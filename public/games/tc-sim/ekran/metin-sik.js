/**
 * The stories a life meets again and again: the bus, the boss, Mehmet, a call
 * from home. They come back every year or so, so most of them are told in more
 * than one way; ekran/metin.js picks the next telling each time.
 * id: [title, text or [text, text, text], { choice: label }] for tr, en and pl.
 */
export const SIK = {
  net_referral_offer: [
    [`Adını vereyim mi?`, [`Bir tanıdığının çalıştığı yerde eleman aranıyor. "İstersen adını vereyim" diyor.`, `Eski bir tanıdık kahvesini karıştırıyor: "Bizim orada bir yer açıldı, aklıma sen geldin."`, `Masadan kalkarken kolunu tutuyor: "İş bakıyorsan bizim müdürle konuşurum."`], { take: `Ver, konuşayım`, wait: `Şimdilik kalsın` }],
    [`Shall I mention you?`, [`They are hiring where someone you know works. "I can give them your name if you like."`, `An old acquaintance stirs the coffee: "A place opened up at ours. I thought of you."`, `As you get up, a hand on your arm: "If you are looking, I will talk to our manager."`], { take: `Yes, please do`, wait: `Not for now` }],
    [`Wspomnieć o tobie?`, [`Tam, gdzie pracuje ktoś ze znajomych, szukają ludzi. "Mogę podać twoje nazwisko, jeśli chcesz".`, `Ktoś z dawnych znajomych miesza kawę: "Zwolniło się u nas miejsce, od razu przyszło mi na myśl twoje nazwisko".`, `Wstajesz od stołu, a ktoś łapie cię za rękę: "Jeśli szukasz pracy, porozmawiam z naszym kierownikiem".`], { take: `Tak, poproszę`, wait: `Na razie nie` }]],
  life_baba_benzin: [
    [`Babanın arabası`, [`Baban anahtarı uzatıyor: "Akşam alabilirsin. Depo yarım, kendi işine gideceksen sen doldur."`, `Anahtar masada. Baban başını kaldırmadan soruyor: "Geçen sefer depo boş döndü. Bu sefer?"`, `Arabaya ihtiyacın var. Baban camdan sesleniyor: "Benzin göstergesi bozuk değil, haberin olsun."`], { fill: `Depoyu doldur`, half: `Biraz koy, yeter`, refuse: `Boş ver, yürü` }],
    [`Your father's car`, [`Your father holds out the key: "You can have it tonight. Half a tank. If it is for your own business, you fill it."`, `The key is on the table. He does not look up: "Last time it came back empty. And this time?"`, `You need the car. He calls from the window: "The fuel gauge is not broken, just so you know."`], { fill: `Fill the tank`, half: `Put in a little`, refuse: `Forget it, walk` }],
    [`Samochód taty`, [`Tata podaje kluczyki: "Wieczorem możesz wziąć. Pół baku. Jeśli jedziesz w swoich sprawach, zatankuj".`, `Kluczyki leżą na stole. Tata nie podnosi głowy: "Ostatnio wrócił z pustym bakiem. A teraz?"`, `Potrzebujesz auta. Tata woła z okna: "Wskaźnik paliwa działa, tak tylko mówię".`], { fill: `Zatankuj do pełna`, half: `Wlej trochę`, refuse: `Daj spokój, idź pieszo` }]],
  mom_needs_money: [
    [`Annen para soruyor`, [`"Sende biraz para var mı? Bu ay sıkıştık." Bunu söylerken yüzüne bakmıyor.`, `Mutfak masasında fatura açık duruyor. Annen lafı dolandırıyor, sonra söylüyor: "Bu ay bize destek olur musun?"`, `Annen alışveriş listesinin yarısını çizmiş. "Sende var mı bu ay?" diyor.`], { give: `Para ver`, rent: `"Kira gününe kadar bende de yok" de`, lie: `"Param yok" de (aslında var)` }],
    [`Your mother asks for money`, [`"Do you have a little money? We are short this month." She does not look at you when she says it.`, `The bill lies open on the kitchen table. She talks around it, then says: "Could you help us this month?"`, `Half of her shopping list is crossed out. "Do you have any this month?"`], { give: `Give her money`, rent: `Say you have none until rent day`, lie: `Say you are broke (you are not)` }],
    [`Mama pyta o pieniądze`, [`"Masz trochę pieniędzy? W tym miesiącu krucho". Mówi to i nie patrzy ci w oczy.`, `Na stole w kuchni leży rachunek. Mama krąży wokół tematu, w końcu mówi: "Pomożesz nam w tym miesiącu?"`, `Połowa listy zakupów jest skreślona. "Masz coś w tym miesiącu?" pyta mama.`], { give: `Daj pieniądze`, rent: `Powiedz, że do dnia czynszu nic nie masz`, lie: `Powiedz, że nie masz (a masz)` }]],
  net_npc_job_shift: [
    [`Biri iş değiştirmiş`, [`Bir tanıdığın yeni bir işe başlamış. Haberi başkasından duydun.`, `Bir tanıdığın işinden ayrılmış. Nedenini kimse bilmiyor.`, `Eskiden her gün gördüğün biri başka yere geçmiş. Arasan sevinir.`], { call: `Ara, hâlini sor`, ignore: `Geç` }],
    [`Somebody changed jobs`, [`Someone you know has started a new job. You heard it from others.`, `Someone you know has left their job. Nobody knows why.`, `Someone you used to see every day works elsewhere now. A call would make them happy.`], { call: `Call and ask`, ignore: `Let it pass` }],
    [`Ktoś zmienił pracę`, [`Ktoś ze znajomych zaczął nową pracę. Wiesz o tym od innych.`, `Ktoś ze znajomych odszedł z pracy. Nikt nie wie dlaczego.`, `Osoba, którą kiedyś widywało się codziennie, pracuje już gdzie indziej. Ucieszy się z telefonu.`], { call: `Zadzwoń, zapytaj`, ignore: `Odpuść` }]],
  commute_fatigue: [
    [`Otobüs kaçtı`, [`Minibüs dolu geçti, aktarma kaçtı. İşe on dakika kaldı, sen hâlâ duraktasın.`, `Yağmur başladı, otobüs yirmi dakika sonra. Ayakların sabahtan yoruldu.`, `Yine ayakta, yine sıkış tıkış. İneceğin durağı kapıya ulaşamadan geçtin.`], { early: `Yarından itibaren erken çık`, late: `Geç kalmayı göze al` }],
    [`You missed the bus`, [`The minibus went by full and you missed the change. Ten minutes to work and you are still at the stop.`, `It starts to rain and the bus is twenty minutes away. Your feet are tired and it is still morning.`, `Standing again, packed again. Your stop went by before you could reach the door.`], { early: `Leave earlier from now on`, late: `Risk being late` }],
    [`Autobus uciekł`, [`Minibus przejechał pełny, przesiadka przepadła. Za dziesięć minut praca, a ty wciąż na przystanku.`, `Zaczyna padać, autobus za dwadzieścia minut. Nogi bolą już od rana.`, `Znowu na stojąco, znowu w tłoku. Twój przystanek minął, zanim drzwi były w zasięgu ręki.`], { early: `Wychodź odtąd wcześniej`, late: `Trudno, będzie spóźnienie` }]],
  mehmet_ignored_ping: [
    [`Küstün mü?`, [`Mehmet'e kaç haftadır dönmedin. Sonunda sordu: "Bir şey mi var, küstün mü?"`, `Mehmet yine haber yolladı: "Merak ettim. Cevap vermesen de olur ama ver."`, `Arayan Mehmet: "Yaşıyorsun değil mi? Onu söyle, yeter."`], { plan: `"Bu hafta buluşalım" de`, busy: `"Şu an çok yoğunum" de`, seen: `Gördün, yine cevap verme` }],
    [`Are you angry with me?`, [`You have not got back to Mehmet for weeks. In the end he asks: "Is something wrong? Are you angry with me?"`, `Another message from Mehmet: "I was wondering. You do not have to answer, but do."`, `It is Mehmet on the phone: "You are alive, right? Just say that."`], { plan: `Say "let's meet this week"`, busy: `Say you are very busy`, seen: `You saw it. Say nothing again` }],
    [`Obrażasz się?`, [`Od tygodni nie odzywasz się do Mehmeta. W końcu pyta: "Coś się stało? Obrażasz się?"`, `Znowu wiadomość od Mehmeta: "Martwię się. Nie musisz odpisywać, ale odpisz".`, `Dzwoni Mehmet: "Żyjesz, prawda? Powiedz tylko to".`], { plan: `Powiedz: spotkajmy się w tym tygodniu`, busy: `Powiedz, że masz urwanie głowy`, seen: `Widzisz to i znowu milczysz` }]],
  net_intro_chance: [
    [`Seni biriyle tanıştırayım`, [`Bir tanıdığın kolundan tutuyor: "Gel, seni biriyle tanıştırayım. İyi insandır."`, `"Sizi yan yana oturtsam hiç susmazsınız" diyorlar. Karşı masadaki size bakıyor.`, `Kalabalık bir masa. Biri seni yanına çağırıyor: "Bak, bu da bizim arkadaş."`], { accept: `Tanış`, decline: `Başka sefere` }],
    [`Let me introduce you`, [`Someone you know takes your arm: "Come, I want you to meet somebody. Good people."`, `"If I sat you two together you would never stop talking." The person at the next table is looking over.`, `A crowded table. Somebody waves you over: "This is a friend of ours."`], { accept: `Say hello`, decline: `Another time` }],
    [`Poznaj kogoś`, [`Ktoś ze znajomych bierze cię pod rękę: "Chodź, poznasz kogoś. Dobry człowiek".`, `"Razem przegadalibyście całą noc" słyszysz. Osoba przy sąsiednim stoliku patrzy w waszą stronę.`, `Pełny stolik. Ktoś macha do ciebie: "To też nasz znajomy".`], { accept: `Przywitaj się`, decline: `Innym razem` }]],
  network_ask_help: [
    [`"Sıkıştım"`, [`Bir tanıdığından tek kelime geldi: "Sıkıştım." Gerisini sen sormadan söylemeyecek.`, `Tanıdık bir ses, sonra uzun bir sessizlik: "Senden başka arayacak kimsem kalmadı."`, `"Bir ricam olacak, hayır dersen anlarım." Anlamayacağını ikiniz de biliyorsunuz.`], { help: `Para gönder, yanında ol`, no: `"Bu hafta olmaz" de` }],
    [`"I am in trouble"`, [`One line from someone you know: "I am in trouble." They will not say more unless you ask.`, `A familiar voice, then a long silence: "I have nobody else left to call."`, `"I have a favour to ask. I will understand if you say no." You both know they will not.`], { help: `Send money and be there`, no: `Say not this week` }],
    [`"Mam kłopot"`, [`Jedno zdanie od kogoś ze znajomych: "Mam kłopot". Reszty nie powie, dopóki nie zapytasz.`, `Znajomy głos, potem długa cisza: "Nie mam już do kogo dzwonić".`, `"Mam prośbę. Jak odmówisz, zrozumiem". Oboje wiecie, że nie zrozumie.`], { help: `Wyślij pieniądze i pomóż`, no: `Powiedz, że nie w tym tygodniu` }]],
  life_meyhane_tab: [
    [`Masa uzadı`, [`Mehmet bir tur daha söyledi. Hesap {1100} oldu. Sabah işin var.`, `"Son bir şey içip kalkıyoruz" diyor Mehmet. Bunu üçüncü söyleyişi. Hesap {1100}.`, `Garson masayı üç kez topladı. Mehmet daha yeni açılıyor. Hesap {1100}.`], { stay: `Kal, hesabı bölüşün`, leave: `Payını bırak, kalk`, cover: `Hepsini sen öde, kalkın` }],
    [`The evening got long`, [`Mehmet ordered another round. The bill is {1100} and you work in the morning.`, `"One last drink and we go," says Mehmet. It is the third time he says it. The bill: {1100}.`, `The waiter has cleared the table three times. Mehmet is only getting started. The bill: {1100}.`], { stay: `Stay and split the bill`, leave: `Leave your share and go`, cover: `Pay for everything, then go` }],
    [`Wieczór się przeciąga`, [`Mehmet zamówił następną kolejkę. Rachunek: {1100}, a rano praca.`, `"Ostatni i idziemy" mówi Mehmet. Mówi to trzeci raz. Rachunek: {1100}.`, `Kelner trzeci raz sprzątnął stolik. Mehmet dopiero się rozkręca. Rachunek: {1100}.`], { stay: `Zostań, podzielcie rachunek`, leave: `Zostaw swoją część i idź`, cover: `Zapłać za wszystko i wyjdźcie` }]],
  single_third_wheel: [
    [`Üç kişilik masa`, [`Mehmet yanında biriyle geldi. İkisi yan yana oturuyor, sen karşılarındasın. Menüyü ezberledin.`, `"Tanışın istedim" diyor Mehmet. On dakikadır yalnız birbirlerine bakıyorlar.`, `Masada üç kişisiniz ama sohbet iki kişilik. Sen peçeteyi katlıyorsun.`], { stay: `Kal, hesabı bölüşün`, leave: `Erken kalk` }],
    [`A table for three`, [`Mehmet brought somebody. They sit side by side; you sit opposite and know the menu by heart.`, `"I wanted you to meet," says Mehmet. They have been looking only at each other for ten minutes.`, `Three of you at the table, but the conversation is for two. You fold your napkin.`], { stay: `Stay and split the bill`, leave: `Leave early` }],
    [`Stolik dla trojga`, [`Mehmet kogoś przyprowadził. Siedzą obok siebie, ty naprzeciwko, menu znasz już na pamięć.`, `"Chciałem was poznać" mówi Mehmet. Od dziesięciu minut patrzą tylko na siebie.`, `Przy stole troje ludzi, a rozmowa dla dwojga. Składasz serwetkę.`], { stay: `Zostań, podzielcie rachunek`, leave: `Wyjdź wcześniej` }]],
  body_skipped_lunch: [
    [`Öğle yemeği yok`, [`Öğleni sandviçle geçirecektin, müdür bir iş daha verdi. Saat 16.10, miden boş.`, `"Şunu bitir de çıkarsın" dediler. İki saat oldu. Midenin sesini yanındaki de duydu.`, `Öğle arası toplantıyla doldu. Cebinde bir bisküvi var, ne zamandan kaldığı belli değil.`], { eat: `Çık, bir şey ye`, push: `Bitir, sonra bakarsın` }],
    [`No lunch today`, [`You were going to have a sandwich, then the manager gave you one more thing. It is 4:10 and your stomach is empty.`, `"Finish this and you can go." That was two hours ago. The person next to you can hear your stomach.`, `A meeting ate the lunch break. There is a biscuit in your pocket and nobody knows how old it is.`], { eat: `Go out and eat`, push: `Finish first` }],
    [`Dziś bez obiadu`, [`Miała być kanapka, ale kierownik dorzucił jeszcze jedno zadanie. Jest 16.10, a żołądek pusty.`, `"Skończ to i możesz iść". To było dwie godziny temu. Burczenie słychać obok.`, `Zebranie zjadło przerwę obiadową. W kieszeni leży herbatnik, nie wiadomo z kiedy.`], { eat: `Wyjdź coś zjeść`, push: `Najpierw skończ` }]],
  work_bad_boss: [
    [`"Biz burada aileyiz"`, [`Patron "biz burada aileyiz" dedi. Arkasından cumartesi de gelmeni istedi.`, `Patron herkesin önünde sana döndü: "Bu hafta sonu kimse plan yapmasın."`, `Mesai bitti, patron kapıda: "Beş dakikalık bir şey." Cumartesiden söz ediyor.`], { overtime: `Cumartesi de git`, pushback: `"Cumartesi çalışmıyorum" de` }],
    [`"We are a family here"`, [`The boss said "we are a family here". Then he asked you to come in on Saturday too.`, `In front of everyone the boss turns to you: "Nobody makes plans for this weekend."`, `Work is over and the boss stands at the door: "Five minutes." He means Saturday.`], { overtime: `Go in on Saturday too`, pushback: `Say you do not work Saturdays` }],
    [`"Jesteśmy tu rodziną"`, [`Szef powiedział: "jesteśmy tu rodziną". Zaraz potem kazał przyjść także w sobotę.`, `Szef odwraca się do ciebie przy wszystkich: "Na ten weekend nikt nic nie planuje".`, `Koniec pracy, a szef stoi w drzwiach: "Pięć minut". Chodzi mu o sobotę.`], { overtime: `Przyjdź też w sobotę`, pushback: `Powiedz, że w soboty nie pracujesz` }]],
  life_anne_komsu_compare: [
    [`Komşunun oğlu`, [`Annen mutfakta: "Üst kattaki çocuk bankaya girmiş. Sen hâlâ aynı yerdesin."`, `"Karşıdakinin oğlu müdür olmuş." Annen bunu çayını karıştırırken söylüyor, sana bakmadan.`, `Annen pazardan haberle döndü: komşunun oğlu ev almış. Poşetleri sen taşıdın.`], { deflect: `"O işler öyle olmuyor" de`, snap: `"Bunu dinlemek istemiyorum" de`, promise: `"Bu yaz düzelecek" de` }],
    [`The neighbour's son`, [`Your mother in the kitchen: "The boy upstairs got a job at the bank. You are still in the same place."`, `"The son from across the road is a manager now." She stirs her tea and does not look at you.`, `She came back from the market with news: the neighbour's son bought a flat. You carried the bags.`], { deflect: `Say it does not work like that`, snap: `Say you do not want to hear it`, promise: `Say it will get better this summer` }],
    [`Syn sąsiadów`, [`Mama w kuchni: "Chłopak z góry dostał się do banku. A ty ciągle w tym samym miejscu".`, `"Syn tych z naprzeciwka jest już kierownikiem". Mama miesza herbatę i nie patrzy na ciebie.`, `Mama wróciła z targu z nowiną: syn sąsiadów kupił mieszkanie. Siatki niesiesz ty.`], { deflect: `Powiedz, że to nie takie proste`, snap: `Powiedz, że nie chcesz tego słuchać`, promise: `Powiedz, że latem się ułoży` }]],
  scam_call: [
    [`Telefonda dolandırıcı`, [`Resmî bir ses: "Hesabınız tehlikede, paranızı hemen güvenli hesaba yatırın." Acelesi var.`, `"Adınıza bir dosya açıldı. Kapatmak için {2500} yatırmanız gerekiyor." Arkadan telsiz sesi geliyor.`, `"Bir yakınınız kaza geçirdi, hemen para lazım." Adını sorunca ses bir an duruyor.`], { hang: `Kapat`, pay: `Korkup gönder` }],
    [`A scammer on the line`, [`An official voice: "Your account is in danger, move your money to the safe account now." The voice is in a hurry.`, `"A file has been opened in your name. Pay {2500} to close it." There is a police radio in the background.`, `"A relative of yours had an accident, we need money at once." When you ask for the name, the voice stops for a second.`], { hang: `Hang up`, pay: `Panic and send it` }],
    [`Oszust przy telefonie`, [`Urzędowy głos: "Państwa konto jest zagrożone, proszę natychmiast wpłacić pieniądze na bezpieczny rachunek". Bardzo się spieszy.`, `"Założono sprawę na państwa nazwisko. Aby ją zamknąć, trzeba wpłacić {2500}". W tle słychać policyjne radio.`, `"Ktoś z rodziny miał wypadek, potrzebne są pieniądze". Kiedy pytasz o imię, głos na chwilę milknie.`], { hang: `Rozłącz się`, pay: `Wyślij ze strachu` }]],
  visa_talk: [
    [`Yurt dışına gitmek`, [`Bir tanıdığın vize için dosya hazırlamış. "Sen de bir bak" diyor.`, `Masada herkes gidenleri konuşuyor. Biri sana dönüyor: "Sen hiç düşünmedin mi?"`, `Eski bir tanıdık yurt dışından arıyor: "Burada da hayat zor. Ama başka türlü zor."`], { file: `Sen de dosya hazırla`, stay: `Burada kal` }],
    [`Going abroad`, [`Someone you know has put together a visa file. "Have a look yourself."`, `Everyone at the table talks about those who left. Somebody turns to you: "Have you never thought of it?"`, `An old acquaintance calls from abroad: "Life is hard here too. Just in another way."`], { file: `Prepare a file too`, stay: `Stay here` }],
    [`Wyjazd za granicę`, [`Ktoś ze znajomych przygotował papiery do wizy. "Też się zastanów" słyszysz.`, `Przy stole mówią o tych, co wyjechali. Ktoś pyta: "A ty nigdy o tym nie myślisz?"`, `Dzwoni dawny znajomy z zagranicy: "Tu też jest ciężko. Tylko inaczej".`], { file: `Też przygotuj papiery`, stay: `Zostań tutaj` }]],
  life_saturday_shift: [
    [`Cumartesi çağırıyorlar`, [`İşten haber geldi: "Yarın bir kişi eksiğiz. Gelirsen iyi olur." Planın var mı, onu soran yok.`, `Cuma akşamı telefon çalıyor. Yarınki listeye senin adını yazmışlar bile.`, `"Yarın iki saat uğrasan yeter" diyorlar. O iki saati bilirsin, sekiz saat sürer.`], { go: `Git`, no: `"Gelemem" de` }],
    [`They call you in on Saturday`, [`Word from work: "We are one short tomorrow. It would be good if you came." Nobody asks if you have plans.`, `Friday evening, the phone rings. Your name is already on the list for tomorrow.`, `"Two hours tomorrow is enough," they say. You know those two hours. They last eight.`], { go: `Go in`, no: `Say you cannot` }],
    [`Wzywają w sobotę`, [`Telefon z pracy: "Jutro brakuje nam jednej osoby. Przydasz się". O twoje plany nikt nie pyta.`, `Piątek wieczór, dzwoni telefon. Twoje nazwisko jest już na jutrzejszej liście.`, `"Jutro wystarczą dwie godziny" mówią. Znasz te dwie godziny. Trwają osiem.`], { go: `Idź`, no: `Powiedz, że nie możesz` }]],
  fam_emergency_ask: [
    [`Akrabadan telefon`, [`Arayan bir büyüğün, sesi utanıyor: "Bu ayı bir atlatsak, geri veririz."`, `Bir akraban arıyor. Önce havayı soruyor, sonra işini, en son parayı.`, `Telefonda bir iç çekiş: "Senden istemek ağır geliyor ama başka yol kalmadı."`], { give: `Para gönder`, refuse: `"Bu ay yapamam" de` }],
    [`A call from the family`, [`It is one of your elders, and the voice is ashamed: "If we could just get through this month, we will pay it back."`, `A relative calls. First the weather, then your job, and last of all the money.`, `A sigh on the phone: "It is hard to ask you, but there is no other way left."`], { give: `Send money`, refuse: `Say you cannot this month` }],
    [`Telefon od rodziny`, [`Dzwoni ktoś ze starszych, głos pełen wstydu: "Byle przetrwać ten miesiąc, oddamy".`, `Dzwoni ktoś z krewnych. Najpierw pyta o pogodę, potem o pracę, a na końcu o pieniądze.`, `Westchnienie w słuchawce: "Ciężko mi cię prosić, ale nie ma już innego wyjścia".`], { give: `Wyślij pieniądze`, refuse: `Powiedz, że w tym miesiącu nie możesz` }]],
  job_office_meeting: [
    [`Uzayan toplantı`, [`Bir saattir toplantıdasınız. Konu üç satırlık bir tablo. Söz sırası sana en son gelecek.`, `Toplantının konusu, bir sonraki toplantı. Herkes başını sallıyor.`, `Biri on dakikadır aynı şeyi anlatıyor. Cevabı biliyorsun ama kimse sana bakmıyor.`], { speak: `Kısaca söz al`, notes: `Not tut, çık` }],
    [`The long meeting`, [`You have been in here for an hour over a table of three lines. Your turn to speak comes last.`, `The subject of the meeting is the next meeting. Everyone nods.`, `Somebody has been saying the same thing for ten minutes. You know the answer, but nobody looks at you.`], { speak: `Speak up, briefly`, notes: `Take notes and leave` }],
    [`Długie zebranie`, [`Od godziny siedzicie nad tabelką z trzema wierszami. Ty masz mówić na końcu.`, `Tematem zebrania jest następne zebranie. Wszyscy kiwają głowami.`, `Ktoś od dziesięciu minut mówi to samo. Znasz odpowiedź, ale nikt na ciebie nie patrzy.`], { speak: `Zabierz krótko głos`, notes: `Notuj i wyjdź` }]],
  fam_bayram_travel: [
    [`Bayramda yol var`, [`Annen soruyor: "Bayramda dayına gideceğiz. Biletlere bakayım mı, geliyor musun?"`, `Bayram yaklaşıyor. Annen valizini yatağın üstüne açmış bile.`, `"Dayın seni sordu" diyor annen. Bu, "geliyorsun" demek.`], { go: `Biletini al, git`, stay: `"Bu bayram işim var" de` }],
    [`A trip for the holiday`, [`Your mother asks: "We are going to your uncle's for the holiday. Shall I look at tickets? Are you coming?"`, `The holiday is near. Your mother's suitcase is already open on the bed.`, `"Your uncle asked about you," says your mother. That means you are coming.`], { go: `Buy your ticket and go`, stay: `Say you have to work` }],
    [`Wyjazd na święta`, [`Mama pyta: "Na święta jedziemy do wujka. Mam patrzeć na bilety? Jedziesz z nami?"`, `Święta blisko. Walizka mamy już leży otwarta na łóżku.`, `"Wujek o ciebie pytał" mówi mama. To znaczy: jedziesz.`], { go: `Kup bilet i jedź`, stay: `Powiedz, że masz pracę` }]],
  payday_iban_help: [
    [`Maaş gününü bilen arkadaş`, [`Mehmet: "Maaşın yatmıştır. Bana {600} borç lazımdı, aklında mı?"`, `Para daha cebine girmeden Mehmet aradı: "Bugün maaş günü değil mi?" Takvimi senden iyi biliyor.`, `Mehmet: "{600} verir misin? Ay sonunda öderim." Hangi ayın sonu, onu söylemiyor.`], { pay: `Hemen gönder`, lie: `"Daha yatmadı" de`, push_back: `"Sen de bana borçlusun" de` }],
    [`A friend who knows your payday`, [`Mehmet: "Your pay must be in. I needed to borrow {600}, remember?"`, `The money is not even in your pocket and Mehmet calls: "It is payday, isn't it?" He knows the calendar better than you.`, `Mehmet: "Could you lend me {600}? I will pay at the end of the month." He does not say which month.`], { pay: `Send it now`, lie: `Say it has not come yet`, push_back: `Say he owes you too` }],
    [`Kolega, który zna dzień wypłaty`, [`Mehmet: "Wypłata pewnie już jest. Miałem pożyczyć {600}, pamiętasz?"`, `Pieniądze jeszcze nie w kieszeni, a Mehmet już dzwoni: "Dziś wypłata, co?" Zna kalendarz lepiej od ciebie.`, `Mehmet: "Pożyczysz {600}? Oddam na koniec miesiąca". Nie mówi, którego.`], { pay: `Wyślij od razu`, lie: `Powiedz, że jeszcze nie przyszła`, push_back: `Powiedz, że on też jest ci winien` }]],
  family_expectation_window: [
    [`Ailen senden söz istiyor`, [`Evde aylardır ertelenen bir iş var. Herkes sana bakıyor: bu ay ilgilenir misin?`, `Annen defteri açtı: ertelenen işler. İlk sıradakinin yanına senin adını yazmış.`, `"Bunu senden başka yapacak yok" diyorlar. Kapı, fatura, evrak; hepsi bu ay.`], { commit: `"Bu ay hallederim" de`, decline: `"Şimdi olmaz" de` }],
    [`Your family wants your word`, [`Something at home has been put off for months. Everyone looks at you: will you see to it this month?`, `Your mother opens the notebook: things we keep putting off. Next to the first one she has written your name.`, `"There is nobody else to do it," they say. The door, the bill, the papers, all of it this month.`], { commit: `Promise to do it this month`, decline: `Say not now` }],
    [`Rodzina chce twojego słowa`, [`W domu od miesięcy coś czeka na zrobienie. Wszyscy patrzą na ciebie: zajmiesz się tym w tym miesiącu?`, `Mama otwiera zeszyt: sprawy odkładane. Przy pierwszej stoi twoje imię.`, `"Nikt inny tego nie zrobi" mówią. Drzwi, rachunek, papiery, wszystko w tym miesiącu.`], { commit: `Obiecaj, że to zrobisz`, decline: `Powiedz, że nie teraz` }]],
  life_depth_overwork_echo: [
    [`Fazla mesainin faturası`, [`Aylarca durmadan çalıştın. Şimdi sabah alarmı kapatıp yeniden uyuyorsun.`, `Müdür işinden memnun, bedenin değil. Omzun haftalardır ağrıyor.`, `Fazla mesaiyle aldığın para bitti, yorgunluğu duruyor.`], { "slow-down": `Yükü azalt`, "push-through": `Böyle devam et` }],
    [`The price of overtime`, [`You worked for months without a break. Now you switch off the alarm and fall asleep again.`, `Your manager is happy with you. Your body is not. Your shoulder has hurt for weeks.`, `The money from the overtime is gone. The tiredness is still here.`], { "slow-down": `Do less`, "push-through": `Keep going` }],
    [`Cena nadgodzin`, [`Miesiące pracy bez przerwy. Teraz wyłączasz budzik i znów zasypiasz.`, `Kierownik jest zadowolony, ciało nie. Bark boli od tygodni.`, `Pieniądze z nadgodzin się skończyły, zmęczenie zostało.`], { "slow-down": `Zwolnij`, "push-through": `Nie zwalniaj` }]],
  work_mentor: [
    [`İşin ustası`, [`Eski bir çalışan yanına geldi: "Bu iş böyle yapılmaz. Bak, göstereyim."`, `İş yerinin en eskisi sana bir sandalye çekti: "Otur, bunun kısa yolunu anlatayım."`, `"Ben de senin gibi başladım" diye söze girdi. Uzun sürecek ama işine yarayabilir.`], { learn: `Dinle, not al`, skip: `Kendi bildiğini yap` }],
    [`Someone who knows the job`, [`A senior colleague comes over: "That is not how it is done. Let me show you."`, `The oldest hand in the place pulls up a chair: "Sit, I will tell you the short way."`, `"I started out just like you," the story begins. It will take a while, but it may be worth it.`], { learn: `Listen and take notes`, skip: `Do it your own way` }],
    [`Ktoś, kto zna tę robotę`, [`Podchodzi ktoś z najstarszych pracowników: "Tak się tego nie robi. Pokażę ci".`, `Ktoś, kto pracuje tu najdłużej, podsuwa ci krzesło: "Siadaj, powiem ci, jak to zrobić szybciej".`, `"Moje początki były takie same" słyszysz. To potrwa, ale może się przydać.`], { learn: `Słuchaj i notuj`, skip: `Rób po swojemu` }]],
  unemployed_pressure: [
    [`İlanlardan ses yok`, [`Başvurduğun yerlerden dönen yok. Evde herkes işe gidiyor, sen salondasın.`, `Telefon çaldı, koştun. Yanlış numara.`, `Bir ilana on beş gün önce yazmıştın. İlan hâlâ duruyor, cevap yok.`], { search: `Yeni ilanlara bak`, pause: `Bir hafta daha bekle` }],
    [`No word from the adverts`, [`Nobody answers your applications. Everyone leaves for work; you stay in the living room.`, `The phone rang and you ran for it. Wrong number.`, `You answered an advert two weeks ago. The advert is still there, the answer is not.`], { search: `Look at new adverts`, pause: `Wait one more week` }],
    [`Cisza po ogłoszeniach`, [`Nikt nie odpowiada na twoje podania. Wszyscy wychodzą do pracy, ty zostajesz w salonie.`, `Zadzwonił telefon, biegniesz do słuchawki. Pomyłka.`, `Dwa tygodnie temu poszło zgłoszenie. Ogłoszenie nadal wisi, odpowiedzi brak.`], { search: `Przejrzyj nowe ogłoszenia`, pause: `Poczekaj jeszcze tydzień` }]],
  family_independence_talk: [
    [`Bu evde daha ne kadar?`, [`Annen soruyor: "Burada daha ne kadar kalacaksın? Kovmuyorum, merak ediyorum."`, `Annenin gözü odanda: "Buraya dikiş makinesi sığar aslında."`, `Arkadaşların ev tutmuş. Annen çayını koyarken soruyor: "Sen ne düşünüyorsun?"`], { plan: `Taşınmayı planla`, stay: `"Şimdilik buradayım" de` }],
    [`How much longer in this house?`, [`Your mother asks: "How long will you stay here? I am not throwing you out, I am only curious."`, `Your mother has her eye on your room: "The sewing machine would fit in here, actually."`, `Your friends have rented places of their own. Your mother pours the tea: "And what do you think?"`], { plan: `Plan to move out`, stay: `Say you are staying for now` }],
    [`Jak długo jeszcze w tym domu?`, [`Mama pyta: "Jak długo tu zostaniesz? Nie wyrzucam cię, tylko pytam".`, `Mama ma oko na twój pokój: "Zmieściłaby się tu maszyna do szycia".`, `Znajomi wynajęli już mieszkania. Mama nalewa herbatę: "A ty co o tym myślisz?"`], { plan: `Zaplanuj wyprowadzkę`, stay: `Powiedz, że na razie zostajesz` }]],
  body_pharmacy: [
    [`Eczanede`, [`Başın iki gündür ağrıyor. Eczacı: "Ciddi görünmüyor, dinlenin."`, `Boğazın yanıyor. Eczanede sıra var, önünde dört kişi öksürüyor.`], { buy: `İlacı al, evde yat`, skip: `"Geçer" de, devam et` }],
    [`At the pharmacy`, [`Your head has been aching for two days. The pharmacist says: "It does not look serious. Get some rest."`, `Your throat burns. There is a queue at the pharmacy and four people ahead of you are coughing.`], { buy: `Buy the medicine and rest`, skip: `Say it will pass` }],
    [`W aptece`, [`Od dwóch dni boli głowa. Farmaceuta mówi: "To nie wygląda groźnie, proszę odpocząć".`, `Gardło piecze. W aptece kolejka, cztery osoby przed tobą kaszlą.`], { buy: `Kup lek i odpocznij`, skip: `Powiedz, że samo przejdzie` }]],
  family_obligation: [
    [`Babanın sana ihtiyacı var`, [`Baban hafta sonu bir el istiyor. Merdiveni çıkarmış bile.`, `Baban dolabı tek başına itmeye kalkmış, beli tutulmuş. "Bir el atsan" diyor.`], { attend: `Yanında ol`, ignore: `"Bu hafta gelemem" de` }],
    [`Your father needs you`, [`Your father wants a hand this weekend. He has already brought out the ladder.`, `Your father tried to push the wardrobe alone and hurt his back. "If you could give me a hand," he says.`], { attend: `Be there`, ignore: `Say you cannot this week` }],
    [`Tata cię potrzebuje`, [`Tata prosi o pomoc w weekend. Drabina już stoi.`, `Tata próbował sam przesunąć szafę i strzeliło mu w plecach. "Pomożesz?" pyta.`], { attend: `Pomóż mu`, ignore: `Powiedz, że w tym tygodniu nie możesz` }]],
  work_layoff_rumor: [
    [`İşten çıkarma konuşuluyor`, [`Sen içeri girince üç kişi birden sustu. Bir liste varmış.`, `Müdürün kapısı bütün gün kapalı kaldı. Kimse çay molasına çıkmıyor.`], { search: `Sessizce iş ara`, stay: `Aldırma` }],
    [`Talk of layoffs`, [`You walk in and three people stop talking at once. They say there is a list.`, `The manager's door has been shut all day. Nobody goes out for a tea break.`], { search: `Quietly look for a job`, stay: `Pay no attention` }],
    [`Mówi się o zwolnieniach`, [`Wchodzisz i trzy osoby naraz milkną. Podobno jest lista.`, `Drzwi kierownika cały dzień zamknięte. Nikt nie wychodzi na herbatę.`], { search: `Po cichu szukaj pracy`, stay: `Nie przejmuj się` }]],
  fam_elder_care: [
    [`Bu hafta ona kim bakacak?`, [`Aile büyüğünüz bu hafta yalnız kalamaz. Herkes birbirine bakıyor, sonra sana.`, `İlaçlar sabah, öğle, akşam. Biri yanında kalmalı ama herkesin işi var.`], { stay: `Sen bak`, pay: `Bakıcı tut` }],
    [`Who will look after them this week?`, [`Your elderly relative cannot be alone this week. Everyone looks at each other, then at you.`, `Medicine in the morning, at noon and at night. Somebody has to stay, but everybody is busy.`], { stay: `Do it yourself`, pay: `Hire a carer` }],
    [`Kto się zaopiekuje w tym tygodniu?`, [`Ktoś ze starszych nie może zostać sam. Wszyscy patrzą po sobie, a potem na ciebie.`, `Leki rano, w południe i wieczorem. Ktoś musi zostać, a każdy ma zajęcia.`], { stay: `Zajmij się tym`, pay: `Wynajmij opiekunkę` }]],
  fam_marriage_pressure: [
    [`"Yaşın geçiyor"`, [`Kimse açıkça söylemiyor ama her laf aynı yere geliyor: ne zaman evleneceksin?`, `Annen bir düğünden döndü. "Gelin senden üç yaş küçük" diyor, elbisesini asarken.`], { deflect: `Konuyu değiştir`, promise: `"Sonra konuşuruz" de` }],
    [`"You are not getting younger"`, [`Nobody says it openly, but every talk ends in the same place: when will you get married?`, `Your mother is back from a wedding. "The bride is three years younger than you," she says, hanging up her dress.`], { deflect: `Change the subject`, promise: `Say you will talk later` }],
    [`"Lata lecą"`, [`Nikt nie mówi wprost, ale każda rozmowa kończy się tak samo: kiedy ślub?`, `Mama wróciła z wesela. "Panna młoda jest trzy lata młodsza od ciebie" mówi, wieszając sukienkę.`], { deflect: `Zmień temat`, promise: `Powiedz, że pogadacie później` }]],
  network_return_favor: [
    [`Şimdi sıra sende`, [`Zor gününde yanında duran biri bu kez senden destek istiyor.`, `"O zaman ben gelmiştim, hatırlarsın." Hatırlıyorsun.`], { help: `Yardım et`, decline: `Bu kez hayır de` }],
    [`Now it is your turn`, [`Someone who stood by you on a bad day now needs your help.`, `"I came that time, you remember." You do remember.`], { help: `Help`, decline: `Say no this time` }],
    [`Teraz twoja kolej`, [`Ktoś, kto był przy tobie w złym dniu, teraz prosi o pomoc.`, `"Pamiętasz tamten raz?" Pamiętasz.`], { help: `Pomóż`, decline: `Tym razem odmów` }]],
  jobless_silence: [
    [`İki haftadır cevap yok`, [`Bir yer "değerlendiriyoruz" demişti. İki hafta oldu, hâlâ değerlendiriyorlar.`, `Aynı özgeçmişi on yere gönderdin. On yerden de aynı sessizlik geldi.`], { again: `Bir daha başvur`, walk: `Çık, hava al` }],
    [`Two weeks without an answer`, [`One place said "we are considering it". That was two weeks ago and they are still considering.`, `You sent the same CV to ten places. The same silence came back from all ten.`], { again: `Apply again`, walk: `Go out for some air` }],
    [`Dwa tygodnie ciszy`, [`Jedna firma powiedziała: "rozpatrujemy". Minęły dwa tygodnie i dalej rozpatruje.`, `To samo CV poszło w dziesięć miejsc. Z dziesięciu wróciła ta sama cisza.`], { again: `Zgłoś się jeszcze raz`, walk: `Wyjdź się przewietrzyć` }]],
  class_shift: [
    [`İki masa arasında`, [`Eski mahallede "değiştin" diyorlar. Yeni çevrende ise hâlâ eski mahallelisin.`, `Eski arkadaşların hesabı senden bekliyor. Yeni arkadaşların nereli olduğunu soruyor.`], { own: `Yeni hayatını sahiplen`, return: `Eski arkadaşlarınla otur` }],
    [`Between two tables`, [`In the old neighbourhood they say you have changed. Among the new people you are still the one from the old neighbourhood.`, `Your old friends expect you to pay the bill. Your new friends ask where you come from.`], { own: `Own your new life`, return: `Sit with your old friends` }],
    [`Między dwoma stołami`, [`W starej dzielnicy mówią, że to już nie ty. Wśród nowych ludzi wciąż jesteś kimś ze starej dzielnicy.`, `Starzy znajomi czekają, aż zapłacisz rachunek. Nowi pytają, skąd jesteś.`], { own: `Przyjmij nowe życie`, return: `Usiądź ze starymi znajomymi` }]],
  jobless_family_ask: [
    [`"Kaç yere başvurdun?"`, [`Annen salonda soruyor: "Bu hafta kaç yere başvurdun?" Cevap üç.`, `Annen çayı önüne koydu ama gitmedi: "Arayan oldu mu?"`], { number: `Büyük bir sayı söyle`, true: `"Üç, hiçbiri dönmedi" de` }],
    [`"How many places did you try?"`, [`Your mother asks in the living room: "How many places did you apply to this week?" The answer is three.`, `Your mother put the tea in front of you and stayed: "Has anybody called?"`], { number: `Say a big number`, true: `Say "three, and nobody answered"` }],
    [`"Ile zgłoszeń?"`, [`Mama pyta w salonie: "Ile zgłoszeń w tym tygodniu?" Odpowiedź brzmi: trzy.`, `Mama postawiła przed tobą herbatę i nie odchodzi: "Ktoś dzwonił?"`], { number: `Podaj dużą liczbę`, true: `Powiedz: trzy i cisza` }]],
  network_favor_due: [
    [`Verdiğin söz`, [`Bir tanıdığın arıyor: "Bana bir sözün vardı, unutmadın değil mi?"`, `"Ne zaman istersen" demiştin. İstediği zaman bu hafta.`], { fulfill: `Sözünü tut`, decline: `"Bu kez yapamam" de` }],
    [`The promise you made`, [`Someone you know calls: "You promised me something. You have not forgotten, have you?"`, `You had said "any time you like". The time is this week.`], { fulfill: `Keep your word`, decline: `Say you cannot this time` }],
    [`Twoja obietnica`, [`Dzwoni ktoś ze znajomych: "Mam od ciebie obietnicę, pamiętasz, prawda?"`, `Umowa była: "kiedy tylko zechcesz". Ten moment to ten tydzień.`], { fulfill: `Dotrzymaj słowa`, decline: `Powiedz, że tym razem nie możesz` }]],
  family_expectation_followup: [
    [`Ailene verdiğin söz`, [`"Bu ay hallederim" demiştin. Ay bitiyor, annen takvime bakıyor.`, `Söz verdiğin iş hâlâ duruyor. Kimse bir şey demiyor, hepsi sana bakıyor.`], { kept: `Git, işi bitir`, broken: `"Yetiştiremedim" de` }],
    [`The promise to your family`, [`"I will do it this month," you had said. The month is ending and your mother looks at the calendar.`, `The thing you promised to do is still there. Nobody says a word. They all look at you.`], { kept: `Go and finish it`, broken: `Say you could not make it` }],
    [`Słowo dane rodzinie`, [`"Zrobię to w tym miesiącu" brzmiała obietnica. Miesiąc się kończy, mama patrzy na kalendarz.`, `Obiecana sprawa wciąż czeka. Nikt nic nie mówi, wszyscy patrzą na ciebie.`], { kept: `Idź i skończ to`, broken: `Powiedz, że się nie udało` }]],
  family_independence_followup: [
    [`Taşınma işi ne oldu?`, [`Haftalar geçti. Annen soruyor: "Ev bakıyordun, vaz mı geçtin?"`, `Baban tanıdık bir emlakçının kartını buzdolabına asmış. Kimse kartın lafını etmiyor.`], { move: `Bu ay taşın`, delay: `Biraz daha bekle` }],
    [`What about moving out?`, [`Weeks have passed. Your mother asks: "You were looking for a place. Did you change your mind?"`, `Your father has put an estate agent's card on the fridge. Nobody mentions it.`], { move: `Move out this month`, delay: `Wait a little longer` }],
    [`Co z wyprowadzką?`, [`Minęły tygodnie. Mama pyta: "Szukasz mieszkania czy już nie?"`, `Tata powiesił na lodówce wizytówkę znajomego pośrednika. Nikt o niej nie wspomina.`], { move: `Wyprowadź się w tym miesiącu`, delay: `Poczekaj jeszcze trochę` }]],
  job_market_late_close: [
    [`Kapanıştan sonra yarım saat`, `Müdür: "Reyon bitmedi, yarım saat daha." Son otobüsün kalkmasına az kaldı.`, { stay: `Kal, bitir`, leave: `"Mesaim bitti" de` }],
    [`Half an hour after closing`, `The manager: "The shelves are not done, half an hour more." The last bus leaves soon.`, { stay: `Stay and finish`, leave: `Say your shift is over` }],
    [`Pół godziny po zamknięciu`, `Kierownik: "Półki jeszcze nieskończone, pół godziny". Zaraz odjeżdża ostatni autobus.`, { stay: `Zostań i skończ`, leave: `Powiedz, że twoja zmiana się skończyła` }]],
  health_warning: [
    [`Bedenin uyarıyor`, `Merdiveni çıkarken durman gerekti. Yorgunluğun uyusan da geçmiyor.`, { clinic: `Sağlık ocağına git`, ignore: `Şimdilik ertele` }],
    [`Your body is warning you`, `You had to stop halfway up the stairs. You are tired all the time, even after sleeping.`, { clinic: `Go to the clinic`, ignore: `Put it off` }],
    [`Ciało ostrzega`, `W połowie schodów trzeba było stanąć. Zmęczenie nie mija, nawet po śnie.`, { clinic: `Idź do przychodni`, ignore: `Odłóż to` }]],
  secret_confrontation: [
    [`Kapalı kapın`, `Annen lafı dolandırıyor: kapın neden hep kapalı, kiminle konuşuyorsun? Ne kadarını anlatacaksın?`, { open: `Açıkça konuş`, protect: `Kendine sakla` }],
    [`Your closed door`, `Your mother talks around it: why is your door always shut, who are you talking to? How much will you tell her?`, { open: `Speak openly`, protect: `Keep it to yourself` }],
    [`Twoje zamknięte drzwi`, `Mama krąży wokół tematu: czemu drzwi są ciągle zamknięte, z kim rozmawiasz? Ile jej powiesz?`, { open: `Powiedz wprost`, protect: `Zachowaj to dla siebie` }]],
  former_contact_reconnect: [
    [`Yıllar sonra bir ses`, `Uzun zamandır görüşmediğin biri seni aradı: "Geçen gün aklıma geldin."`, { reconnect: `Buluşun`, leave: `Olduğu yerde kalsın` }],
    [`A voice after years`, `Someone you have not seen for a long time is calling: "You came to my mind the other day."`, { reconnect: `Meet up`, leave: `Leave it where it is` }],
    [`Głos po latach`, `Dzwoni ktoś, kogo dawno nie było w twoim życiu: "Ostatnio często o tobie myślę".`, { reconnect: `Spotkajcie się`, leave: `Niech zostanie, jak jest` }]],
  family_late_night: [
    [`Gece yarısı, kapıda annen`, `Saat 01.10. Anahtarı sessizce çevirdin ama annen koridorda: "Nerede kaldın?"`, { lie: `Bir şey uydur`, truth: `Doğruyu söyle`, tell_elif: `Elif'le olduğunu söyle`, room: `Cevap vermeden odana git` }],
    [`After midnight, your mother in the hall`, `It is ten past one. You turned the key quietly, but your mother is standing there: "Where have you been?"`, { lie: `Make something up`, truth: `Tell the truth`, tell_elif: `Say you were with Elif`, room: `Go to your room without a word` }],
    [`Po północy, mama w korytarzu`, `Dziesięć po pierwszej. Klucz obraca się cicho, ale mama już stoi: "Gdzie się podziewasz?"`, { lie: `Wymyśl coś`, truth: `Powiedz prawdę`, tell_elif: `Powiedz, że z Elif`, room: `Idź do pokoju bez słowa` }]],
  burnout_warning: [
    [`Sabrın azaldı`, `Haftalardır durmadan çalışıyorsun. Bugün bir çay kaşığının sesine sinirlendin.`, { slow: `Biraz yavaşla`, push: `Devam et` }],
    [`Short of patience`, `You have worked without a break for weeks. Today the sound of a teaspoon made you angry.`, { slow: `Slow down a little`, push: `Keep going` }],
    [`Coraz mniej cierpliwości`, `Od tygodni praca bez przerwy. Dziś zdenerwował cię dźwięk łyżeczki.`, { slow: `Trochę zwolnij`, push: `Nie zwalniaj` }]],
  mehmet_elif_gossip: [
    [`Kim ne demiş?`, `Mehmet sesini alçaltıyor: "Elif senin arkandan konuşmuş, duydun mu?"`, { side_mehmet: `Mehmet'e inan`, side_elif: `Elif'i ara, kendin sor`, stay_out: `Karışma` }],
    [`Who said what?`, `Mehmet lowers his voice: "Elif has been talking behind your back. Did you hear?"`, { side_mehmet: `Believe Mehmet`, side_elif: `Call Elif and ask her`, stay_out: `Stay out of it` }],
    [`Kto co powiedział?`, `Mehmet ścisza głos: "Elif obgaduje cię za plecami. Wiesz o tym?"`, { side_mehmet: `Uwierz Mehmetowi`, side_elif: `Zadzwoń do Elif i zapytaj`, stay_out: `Nie mieszaj się` }]],
  loan_repayment: [
    [`Mehmet borcunu konuşmak istiyor`, `Mehmet arıyor: "Sana borcum vardı. Getireyim mi?" Sesi pek rahat değil.`, { collect: `Paranı al`, forgive: `"Boş ver, kapandı" de` }],
    [`Mehmet wants to talk about his debt`, `Mehmet is calling: "I still owe you. Shall I bring it?" He does not sound at ease.`, { collect: `Take your money`, forgive: `Say it is settled` }],
    [`Mehmet w sprawie długu`, `Dzwoni Mehmet: "Jestem ci winien pieniądze. Przynieść?" W głosie słychać kłopot.`, { collect: `Weź swoje pieniądze`, forgive: `Powiedz, że dług skasowany` }]],
  night_call_mehmet: [
    [`Gece yarısı telefonu`, `Saat 00.40, arayan Mehmet: "Kafam çok kötü. Gelebilir misin?"`, { go: `Git`, phone: `Telefonda dinle`, refuse: `"Yarın konuşuruz" de` }],
    [`A call at midnight`, `It is 00:40 and Mehmet is on the phone: "I am in a bad way. Can you come?"`, { go: `Go`, phone: `Listen on the phone`, refuse: `Say you will talk tomorrow` }],
    [`Telefon o północy`, `00.40, dzwoni Mehmet: "Kiepsko ze mną. Możesz przyjechać?"`, { go: `Jedź`, phone: `Wysłuchaj go przez telefon`, refuse: `Powiedz, że pogadacie jutro` }]],
  friend_followup: [
    [`Mehmet'ten iyi haber`, `Yardımın işe yaramış: Mehmet'i iş görüşmesine çağırmışlar. İlk seni aradı.`, { celebrate: `Birlikte kutlayın`, message: `Telefonda tebrik et` }],
    [`Good news from Mehmet`, `Your help worked: Mehmet has been called for an interview. He told you first.`, { celebrate: `Celebrate together`, message: `Congratulate him by phone` }],
    [`Dobra wiadomość od Mehmeta`, `Twoja pomoc się przydała: Mehmeta zaprosili na rozmowę o pracę. Dzwoni najpierw do ciebie.`, { celebrate: `Świętujcie razem`, message: `Pogratuluj przez telefon` }]],
  lc_id_queue: [
    [`Sıra numaran 184`, `İkametgâh, nüfus sureti, bir imza. Memur "eksik evrak" diyor. Evrak elinde ama o başka bir kâğıt istiyor.`, { wait: `Bekle, bugün bitsin`, later: `Başka gün gel` }],
    [`Your number is 184`, `Proof of address, a civil record, one signature. The clerk says "missing paper". You hold the paper; the clerk wants another one.`, { wait: `Wait and finish it today`, later: `Come back another day` }],
    [`Twój numer: 184`, `Zameldowanie, odpis, jeden podpis. Urzędnik mówi: "brakuje papieru". Trzymasz papier w ręku, ale on chce inny.`, { wait: `Czekaj i załatw to dziś`, later: `Przyjdź innym razem` }]],
  work_review: [
    [`İlk değerlendirme`, `Müdür seni odasına çağırdı: "İlk ayların nasıl geçti?" Önünde adının yazdığı bir kâğıt var.`, { steady: `"Böyle iyi" de`, responsibility: `Daha fazla iş iste` }],
    [`The first review`, `The manager calls you in: "How were your first months?" There is a sheet with your name on it.`, { steady: `Say you are fine as it is`, responsibility: `Ask for more work` }],
    [`Pierwsza ocena`, `Kierownik wzywa cię do siebie: "Jak minęły pierwsze miesiące?" Przed nim leży kartka z twoim nazwiskiem.`, { steady: `Powiedz, że tak jest dobrze`, responsibility: `Poproś o więcej zadań` }]],
  moving_help_mehmet: [
    [`Mehmet taşınıyor`, `"Öğlen kamyonet geliyor, iki saat yeter" diyor Mehmet. Buzdolabından hiç söz etmiyor.`, { help: `Yardıma git`, excuse: `Bahane uydur`, cash: `Gitme, para gönder` }],
    [`Mehmet is moving house`, `"The van comes at noon, two hours will do," says Mehmet. He does not mention the fridge.`, { help: `Go and help`, excuse: `Make an excuse`, cash: `Stay home, send money` }],
    [`Mehmet się przeprowadza`, `"W południe przyjeżdża furgonetka, wystarczą dwie godziny" mówi Mehmet. O lodówce ani słowa.`, { help: `Idź pomóc`, excuse: `Wykręć się`, cash: `Zostań, wyślij pieniądze` }]],
  life_depth_friend_return: [
    [`Mehmet unutmamış`, `Aylar önce yanında durmuştun. Şimdi Mehmet seni tanıdığı bir işverenle görüştürmek istiyor.`, { "use-referral": `Görüş`, "keep-personal": `"İş ayrı, dostluk ayrı" de` }],
    [`Mehmet has not forgotten`, `You stood by him months ago. Now Mehmet wants you to meet an employer he knows.`, { "use-referral": `Meet them`, "keep-personal": `Keep work and friendship apart` }],
    [`Mehmet pamięta`, `Parę miesięcy temu pomoc przyszła od ciebie. Teraz Mehmet chce cię poznać z pracodawcą, którego zna.`, { "use-referral": `Spotkaj się`, "keep-personal": `Oddziel pracę od przyjaźni` }]],
  family_money_check: [
    [`"Biriktirebiliyor musun?"`, `Annen hesap defterini kapattı: "Bu ay yine az kaldı. Sen kenara bir şey koyabiliyor musun?"`, { open: `Her şeyi anlat`, save: `"Biriktiriyorum" de`, defend: `"Benim param" de` }],
    [`"Are you saving anything?"`, `Your mother closes the account book: "Not much left again this month. Can you put anything aside?"`, { open: `Tell her everything`, save: `Say you are saving`, defend: `Say it is your money` }],
    [`"Odkładasz coś?"`, `Mama zamyka zeszyt z rachunkami: "W tym miesiącu znów mało zostało. Odkładasz coś?"`, { open: `Powiedz jej wszystko`, save: `Powiedz, że odkładasz`, defend: `Powiedz, że to twoje pieniądze` }]],
  mehmet_needs_money: [
    [`Mehmet borç istiyor`, `Mehmet: "Açığım var, {2500} lazım. Uzatmadan söylüyorum çünkü utanıyorum."`, { lend_full: `Hepsini ver`, decline: `"Şu an olmaz" de`, lend_partial: `Bir kısmını ver` }],
    [`Mehmet asks for a loan`, `Mehmet: "I am short. I need {2500}. I am saying it fast because I am ashamed."`, { lend_full: `Give him all of it`, decline: `Say not right now`, lend_partial: `Give him some of it` }],
    [`Mehmet prosi o pożyczkę`, `Mehmet: "Brakuje mi pieniędzy, potrzebuję {2500}. Mówię szybko, bo mi wstyd".`, { lend_full: `Daj całość`, decline: `Powiedz, że teraz nie`, lend_partial: `Daj część` }]],
  cousin_wedding_gold: [
    [`Kuzenin evleniyor`, `Düğün salonundasın. Takı sırası uzuyor, herkes göz ucuyla birbirinin zarfına bakıyor.`, { gold: `Çeyrek altın tak`, cash: `Zarf ver`, excuse: `Bahane uydur, erken çık` }],
    [`Your cousin's wedding`, `You are in the wedding hall. The queue for the gifts grows and everyone glances at everyone's envelope.`, { gold: `Give a gold coin`, cash: `Give an envelope`, excuse: `Make an excuse and leave early` }],
    [`Wesele w rodzinie`, `Sala weselna. Kolejka z prezentami rośnie, każdy zerka na cudze koperty.`, { gold: `Daj złotą monetę`, cash: `Daj kopertę`, excuse: `Wykręć się i wyjdź wcześniej` }]],
  family_marriage_hint: [
    [`"O bile nişanlandı"`, `Annen kahveyi önüne koydu: "Komşununki senden küçük, o bile nişanlandı."`, { dismiss: `Konuyu değiştir`, hide: `"Hayatımda kimse yok" de`, career: `"Önce işim" de`, sit: `Gül, kahveni iç` }],
    [`"Even that one got engaged"`, `Your mother puts the coffee in front of you: "The neighbours' child is younger than you, and already engaged."`, { dismiss: `Change the subject`, hide: `Say there is nobody`, career: `Say work comes first`, sit: `Laugh and drink your coffee` }],
    [`"A już po zaręczynach"`, `Mama stawia przed tobą kawę: "Dziecko sąsiadów jest młodsze od ciebie, a już po zaręczynach".`, { dismiss: `Zmień temat`, hide: `Powiedz, że nikogo nie ma`, career: `Powiedz, że najpierw praca`, sit: `Zaśmiej się, pij kawę` }]],
  lc_bayram_invite: [
    [`Bayramda gelecek misin?`, `Annen telefonda: "Bu bayram gelmezsen baban bir şey demez. Ben derim." Bilet, izin, bir de hediye.`, { go: `Bileti al, git`, skip: `"Bu yıl yetişemem" de` }],
    [`Are you coming for the holiday?`, `Your mother on the phone: "If you do not come this time, your father will say nothing. I will." A ticket, days off, and a present.`, { go: `Buy the ticket and go`, skip: `Say you cannot make it this year` }],
    [`Przyjedziesz na święta?`, `Mama w słuchawce: "Jak nie przyjedziesz, ojciec nic nie powie. Ja powiem". Bilet, urlop i jeszcze prezent.`, { go: `Kup bilet i jedź`, skip: `Powiedz, że w tym roku nie zdążysz` }]],
  network_reconnect_news: [
    [`Eski bir tanıdıktan haber`, `Görüşmeyeli çok olmuş. Duydun ki hayatında bir şeyler değişmiş.`, { ask: `Ara, sor`, later: `Sonra ararsın` }],
    [`News of an old acquaintance`, `You have not met for a long time. You hear that things have changed over there.`, { ask: `Call and ask`, later: `Call another time` }],
    [`Wieści o kimś dawno niewidzianym`, `Długo się nie widzieliście. Podobno dużo się tam zmieniło.`, { ask: `Zadzwoń, zapytaj`, later: `Zadzwoń kiedy indziej` }]],
  lc_selin_ring: [
    [`Selin nişanlanıyor`, `Kuzenin Selin arıyor: "Nişan bu hafta. Sen gelmezsen fotoğrafta boşluk kalır." Zarfı kimse söylemiyor ama herkes biliyor.`, { go: `Git, zarfı götür`, skip: `Arayıp tebrik et, gitme` }],
    [`Selin is getting engaged`, `Your cousin Selin calls: "The engagement is this week. Without you there will be a gap in the photo." Nobody mentions the envelope, everybody knows.`, { go: `Go and bring an envelope`, skip: `Congratulate her by phone` }],
    [`Selin się zaręcza`, `Dzwoni kuzynka Selin: "Zaręczyny w tym tygodniu. Bez ciebie na zdjęciu będzie luka". O kopercie nikt nie mówi, ale każdy wie.`, { go: `Idź z kopertą`, skip: `Pogratuluj przez telefon` }]],
  life_mehmet_needed_you: [
    [`Mehmet gelmedi`, `Zor bir gündü, Mehmet'ten yarım saatini istedin. İki saat sonra döndü: "Uyuyakalmışım."`, { swallow: `"Boş ver" de`, say_it: `Kırıldığını söyle`, keep_score: `Sus, içine at` }],
    [`Mehmet did not come`, `It was a hard day and you asked Mehmet for half an hour. Two hours later he answered: "I fell asleep."`, { swallow: `Say never mind`, say_it: `Tell him it hurt`, keep_score: `Say nothing, remember it` }],
    [`Mehmet nie przyszedł`, `Ciężki dzień, prosisz Mehmeta o pół godziny. Odzywa się po dwóch: "Zasnąłem".`, { swallow: `Powiedz: nieważne`, say_it: `Powiedz, że to zabolało`, keep_score: `Milcz i zapamiętaj` }]],
  lc_bayram_year: [
    [`Yine bayram`, `Bilet geçen yıldan pahalı. Annenin sesi ise aynı: "Geliyorsun, değil mi?"`, { go: `Bu yıl da git`, skip: `"Bu yıl da olmuyor" de` }],
    [`The holiday again`, `The ticket costs more than last year. Your mother sounds the same: "You are coming, aren't you?"`, { go: `Go this year too`, skip: `Say not this year either` }],
    [`Znowu święta`, `Bilet droższy niż rok temu. Głos mamy ten sam: "Przyjedziesz, prawda?"`, { go: `Jedź i w tym roku`, skip: `Powiedz, że i w tym roku nie` }]],
  lc_anne_ask: [
    [`Annen söyleyemiyor`, `"Baban karışmaz, ben soruyorum" diyor annen. Bu ay bir ödemeleri var. Ne kadar olduğunu sen sorana kadar söylemiyor.`, { give: `İstediği kadar gönder`, half: `Yarısını gönder` }],
    [`Your mother cannot say it`, `"Your father stays out of it, so I am asking," says your mother. They have a payment this month. She will not say how much until you ask.`, { give: `Send what she needs`, half: `Send half` }],
    [`Mamie trudno to powiedzieć`, `"Ojciec się nie wtrąca, więc ja pytam" mówi mama. Mają w tym miesiącu ratę. Ile, tego nie powie, dopóki nie zapytasz.`, { give: `Wyślij, ile trzeba`, half: `Wyślij połowę` }]],
  life_mehmet_secret: [
    [`Mehmet'in sırrı`, `Mehmet kapıyı kapattı: "Beni işten çıkarıyorlar galiba. Evde söyleme, annen komşuya anlatır."`, { keep: `Sakla`, tell_anne: `Annene anlat`, half: `İsim vermeden ağzından kaçır` }],
    [`Mehmet's secret`, `Mehmet closes the door: "I think they are letting me go. Do not say it at home, your mother will tell the neighbours."`, { keep: `Keep it`, tell_anne: `Tell your mother`, half: `Let it slip without a name` }],
    [`Sekret Mehmeta`, `Mehmet zamyka drzwi: "Chyba mnie zwalniają. Nie mów w domu, twoja mama powie sąsiadkom".`, { keep: `Zachowaj sekret`, tell_anne: `Powiedz mamie`, half: `Wygadaj się bez nazwiska` }]],
  lc_mehmet_cash: [
    [`"Bu sefer şaka değil"`, `Mehmet: "Kanka çarşambaya {3500} lazım. Bu sefer şaka değil. Annene söyleme."`, { lend: `Ver`, no: `"Bu ay yok" de` }],
    [`"No joke this time"`, `Mehmet: "I need {3500} by Wednesday, mate. No joke this time. Do not tell your mother."`, { lend: `Lend it`, no: `Say not this month` }],
    [`"Tym razem to nie żart"`, `Mehmet: "Do środy potrzebuję {3500}. Tym razem to nie żart. Nie mów swojej mamie".`, { lend: `Pożycz mu`, no: `Powiedz, że nie w tym miesiącu` }]],
  life_chn14_promise: [
    [`Pazar planın yapıldı`, `Annen: "Pazar günü dayına gidiyoruz. Seni de yazdım." Sormadı, haber verdi.`, { accept: `"Olur" de`, refuse: `"Bana sormadın" de` }],
    [`Your Sunday is planned`, `Your mother: "On Sunday we are going to your uncle's. I put you down as well." It was not a question.`, { accept: `Say fine`, refuse: `Say she did not ask you` }],
    [`Niedziela już zaplanowana`, `Mama: "W niedzielę jedziemy do wujka. Ciebie też zapisałam". To nie było pytanie.`, { accept: `Zgódź się`, refuse: `Powiedz, że nikt cię nie pytał` }]],
  lc_funeral_call: [
    [`Memleketten acı haber`, `Annen gece aradı, sesi kısık: "Büyük amcanı kaybettik. Cenaze yarın." Bilet, izin, siyah bir gömlek.`, { go: `Bileti al, git`, send: `Çelenk gönder, "yetişemem" de` }],
    [`Sad news from home`, `Your mother called in the night, her voice low: "Your great-uncle is gone. The funeral is tomorrow." A ticket, days off, a black shirt.`, { go: `Buy a ticket and go`, send: `Send a wreath, say you cannot come` }],
    [`Smutna wieść z rodzinnych stron`, `Mama dzwoni w nocy, mówi cicho: "Zmarł brat dziadka. Pogrzeb jutro". Bilet, urlop, czarna koszula.`, { go: `Kup bilet i jedź`, send: `Wyślij wieniec, powiedz, że nie zdążysz` }]],
  lc_aunt_call: [
    [`Teyzenin randevusu`, `Teyzenin hastane randevusu 09.40'ta, senin işin 09.00'da. "Birlikte gidelim" diyor. Yalnız gitmekten korkuyor.`, { take: `Onunla git`, "pay-taxi": `Taksi tut, sen işe git` }],
    [`Your aunt's appointment`, `Your aunt has to be at the hospital at 9:40, you at work at 9:00. "Let's go together," she says. She is afraid to go alone.`, { take: `Go with her`, "pay-taxi": `Call her a taxi, go to work` }],
    [`Wizyta cioci`, `Ciocia ma być w szpitalu o 9.40, ty w pracy o 9.00. "Chodźmy razem" prosi. Boi się iść sama.`, { take: `Idź z nią`, "pay-taxi": `Zamów jej taksówkę, idź do pracy` }]],
  lc_goal_housing: [
    [`Üstünde "ev" yazan zarf`, `Çekmecende bir zarf var, üstüne "ev" yazmışsın. İçi boş.`, { save: `Kendine bir hedef koy`, spend: `Bu ay kalsın` }],
    [`An envelope marked "home"`, `There is an envelope in your drawer. You wrote "home" on it. It is empty.`, { save: `Set yourself a goal`, spend: `Leave it this month` }],
    [`Koperta z napisem "dom"`, `W szufladzie leży koperta z twoim napisem: "dom". Jest pusta.`, { save: `Wyznacz sobie cel`, spend: `W tym miesiącu odpuść` }]],
  le_old_guarantee: [
    [`Eski bir kefillik`, `Yıllar önce hatır için birine kefil olmuştun. Borcunu ödememiş. Şimdi senden istiyorlar.`, { pay: `Öde, kapansın`, negotiate: `Taksit iste`, refuse: `İmzaya itiraz et` }],
    [`An old guarantee`, `Years ago you signed for someone as a favour. They never paid. Now the money is wanted from you.`, { pay: `Pay it and be done`, negotiate: `Ask for instalments`, refuse: `Contest the signature` }],
    [`Stare poręczenie`, `Lata temu, z grzeczności, twój podpis trafił pod cudzy dług. Nikt go nie spłacił. Teraz chcą pieniędzy od ciebie.`, { pay: `Zapłać i po sprawie`, negotiate: `Poproś o raty`, refuse: `Zakwestionuj podpis` }]],
  le_old_guarantee_return: [
    [`Kefillik dosyası yine açıldı`, `Yıllar önce attığın imza için bu kez resmî bir kâğıt geldi.`, { settle: `Gereğini yap`, delay: `Biraz daha beklet` }],
    [`The guarantee is back`, `This time an official letter has come about the signature you gave years ago.`, { settle: `Do what it asks`, delay: `Let it wait a little` }],
    [`Poręczenie wraca`, `Tym razem przyszło urzędowe pismo w sprawie podpisu sprzed lat.`, { settle: `Zrób, co trzeba`, delay: `Niech jeszcze poczeka` }]],
  lc_sleep_debt: [
    [`Ayakta uyumak`, `Otobüste ayaktasın, gözlerin kapanıyor. Boş bir koltuk var. Oturursan durağını kaçıracaksın.`, { sit: `Otur, uyu`, stand: `Ayakta kal` }],
    [`Asleep on your feet`, `You stand on the bus and your eyes are closing. There is an empty seat. If you sit down, you will miss your stop.`, { sit: `Sit and sleep`, stand: `Stay on your feet` }],
    [`Sen na stojąco`, `Stoisz w autobusie, oczy same się zamykają. Jest wolne miejsce. Jeśli usiądziesz, miniesz swój przystanek.`, { sit: `Usiądź i śpij`, stand: `Stój dalej` }]],
  promise_mehmet_reference: [
    [`Mehmet'e referans`, `Mehmet bir işe başvurmuş: "Seni arayabilirler. Hakkımda iyi bir şey söyler misin?"`, { promise: `Söz ver`, decline: `"Şimdi olmaz" de` }],
    [`A reference for Mehmet`, `Mehmet has applied for a job: "They may call you. Will you say something nice about me?"`, { promise: `Promise`, decline: `Say not now` }],
    [`Referencje dla Mehmeta`, `Mehmet stara się o pracę: "Mogą do ciebie zadzwonić. Powiesz o mnie coś dobrego?"`, { promise: `Obiecaj`, decline: `Powiedz, że nie teraz` }]],
  job_market_missing_item: [
    [`Bir koli eksik`, `Sayımda bir koli eksik çıktı. Müdür başını kaldırmadan: "Dün sen kapatmıştın."`, { own: `"Ben bulurum" de`, push: `Sayım listesini iste` }],
    [`One box is missing`, `The stock count is one box short. The manager does not look up: "You closed yesterday."`, { own: `Say you will find it`, push: `Ask for the count sheet` }],
    [`Brakuje kartonu`, `W remanencie brakuje jednego kartonu. Kierownik nie podnosi wzroku: "Wczorajsze zamknięcie było twoje".`, { own: `Powiedz, że go znajdziesz`, push: `Poproś o listę remanentu` }]],
  single_wedding_invite: [
    [`Tek kişilik davetiye`, `Düğün davetiyesi geldi. Üstünde yalnız senin adın var, yanına kimse yazılmamış.`, { go: `Git, zarfını bırak`, skip: `Tebrik et, gitme` }],
    [`An invitation for one`, `A wedding invitation has come. Only your name is on it, nobody next to it.`, { go: `Go and leave an envelope`, skip: `Send your wishes, stay home` }],
    [`Zaproszenie dla jednej osoby`, `Przyszło zaproszenie na wesele. Jest na nim tylko twoje nazwisko, obok nikogo.`, { go: `Idź i zostaw kopertę`, skip: `Złóż życzenia, nie idź` }]],
  lc_english_ad: [
    [`İngilizce kursu`, `Akşam kursu ilanı: "İş İngilizcesi." Sınıftaki herkes işten gelmiş, herkes yorgun.`, { join: `Yazıl`, skip: `Bu dönem olmasın` }],
    [`An English course`, `An advert for an evening class: "Business English". Everyone in the room has come from work and everyone is tired.`, { join: `Sign up`, skip: `Not this term` }],
    [`Kurs angielskiego`, `Ogłoszenie o kursie wieczorowym: "Angielski w biznesie". Wszyscy w klasie przyszli z pracy i wszyscy są zmęczeni.`, { join: `Zapisz się`, skip: `Nie w tym semestrze` }]],
  lc_status_dinner: [
    [`Pahalı restoran`, `Menüde fiyat yazmıyor. Yanındakiler rahat, sen kafandan hesap yapıyorsun.`, { stay: `Kal, payını öde`, go: `Erken kalk` }],
    [`An expensive restaurant`, `There are no prices on the menu. The others are at ease; you are doing sums in your head.`, { stay: `Stay and pay your share`, go: `Leave early` }],
    [`Droga restauracja`, `W menu nie ma cen. Inni siedzą spokojnie, ty liczysz w głowie.`, { stay: `Zostań i zapłać swoją część`, go: `Wyjdź wcześniej` }]],
  rl_chn15_overtime: [
    [`İki yerden birden`, `Müdür: "Bu akşam kalın." Annen: "Yemek yedi buçukta hazır." İkisi de aynı akşam.`, { work: `İşte kal`, home: `Yemeğe git` }],
    [`Two places at once`, `The manager: "Stay tonight." Your mother: "Dinner is at half past seven." The same evening.`, { work: `Stay at work`, home: `Go to dinner` }],
    [`W dwóch miejscach naraz`, `Kierownik: "Dziś zostajemy dłużej". Mama: "Kolacja o wpół do ósmej". Ten sam wieczór.`, { work: `Zostań w pracy`, home: `Idź na kolację` }]],
  rl_chn18_trip: [
    [`Günübirlik kaçış`, `Mehmet: "Pazar sabah gider, akşam döneriz. Kişi başı {650}. Gel."`, { go: `Git`, skip: `"Bu ay olmaz" de` }],
    [`Away for a day`, `Mehmet: "We leave Sunday morning and we are back by evening. {650} each. Come."`, { go: `Go`, skip: `Say not this month` }],
    [`Wypad na jeden dzień`, `Mehmet: "W niedzielę rano jedziemy, wieczorem wracamy. {650} od osoby. Jedź z nami".`, { go: `Jedź`, skip: `Powiedz, że nie w tym miesiącu` }]],
  le_sibling_crisis: [
    [`Kardeşin işsiz kaldı`, `Kardeşin arıyor. Çalıştığı yer kapanmış, bu ayın kirası yok. Para istemeye dili varmıyor.`, { host: `"Gel, bizde kal" de`, send_money: `Para gönder`, refuse: `"Bu kez yapamam" de` }],
    [`Trouble at your sibling's work`, `The phone rings: your sibling's workplace has closed and there is no money for the rent. The question about money stays unasked.`, { host: `Say "come and stay with us"`, send_money: `Send money`, refuse: `Say you cannot this time` }],
    [`Kłopoty rodzeństwa`, `Dzwoni twoje rodzeństwo: firma zamknięta, nie ma na czynsz. Prośba o pieniądze nie chce przejść przez gardło.`, { host: `Powiedz: przyjedź do nas`, send_money: `Wyślij pieniądze`, refuse: `Powiedz, że tym razem nie możesz` }]],
};
