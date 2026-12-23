// Apartman · the neighbours: door numbers, what moves each vote, what they say
// at the door and what they would like to be promised. Text rows are [tr, en, pl].
//
// `egilim` weights are added to a resident's score in oy.js. Keys are a solution
// kind ("yama"), a topic ("cati") or both ("hayvan:yasak").

export const ADLAR = ["Hasan", "Sevim", "Murat", "Elif", "Kemal", "Ayşe", "Okan", "Nuran", "Barış", "Fatma", "Cemal", "Leyla", "Selin", "Rıza", "Melis", "Hakan"];

/** Block A: ground-floor shops (Z) and two flats per floor. */
export const KAPI_NO = { r10: "Z1", r15: "Z2", r0: "1", r1: "2", r2: "3", r3: "4", r4: "5", r5: "6", r6: "7", r7: "8", r8: "9", r9: "10", r11: "11", r12: "12", r13: "13", r14: "14" };
export const KAT = { r10: 0, r15: 0, r0: 1, r1: 1, r2: 2, r3: 2, r4: 3, r5: 3, r6: 4, r7: 4, r8: 5, r9: 5, r11: 6, r12: 6, r13: 7, r14: 7 };

export const KISILER = {
  r0: {
    hitap: ["Hasan Abi", "Hasan", "Hasan"],
    egilim: {
      yama: [0.3, ["Yirmi yıldır böyle idare ettik, bir yirmi daha ederiz.", "We've managed like this for twenty years; we'll manage twenty more.", "Od dwudziestu lat tak dajemy radę, damy i następne dwadzieścia."]],
      sozlesme: [-0.5, ["Dışarıdan firma bu kapıdan giremez.", "No outside firm walks through this door.", "Żadna obca firma nie przejdzie przez te drzwi."]],
      cephe: [-0.6, ["Biz bu binanın rengiyle büyüdük.", "We grew up with the colour of this building.", "Dorastaliśmy z kolorem tego budynku."]],
      zam: [-0.25, ["Emekli maaşı belli, aidat belli değil.", "My pension is fixed. Your dues aren't.", "Emerytura jest stała, opłaty już nie."]],
      ertele: [0.1, ["Acele işe şeytan karışır.", "Haste makes waste.", "Co nagle, to po diable."]],
    },
    soz: { tur: "zamyok", hafta: 6, t: ["Altı hafta aidata dokunma.", "Leave the dues alone for six weeks.", "Przez sześć tygodni nie ruszaj opłat."] },
    kapi: [
      ["Kapıyı araladı, zinciri açmadı. “Yönetici mi? Biz burada kimleri gördük.”", "He opens the door a crack and leaves the chain on. “The manager? We've seen plenty of those.”", "Uchyla drzwi, łańcucha nie zdejmuje. „Zarządca? Niejednego już tu widzieliśmy.”"],
      ["“Buyur.” Terlik göstermedi. Demek ki kısa sürecek.", "“Yes?” He doesn't offer you slippers. This will be short.", "„Słucham.” Kapci nie proponuje. Czyli będzie krótko."],
      ["“Gel, ayakta durma. Bu bina ayakta duranı sevmez.”", "“Come in, don't stand there. This building doesn't like people who stand around.”", "„Wejdź, nie stój. Ten budynek nie lubi tych, co stoją.”"],
      ["Çay hazırmış. “Bizim zamanımızda yönetici kapı kapı gezerdi. Sen de geziyorsun, aferin.”", "The tea is ready. “In our day the manager went door to door. So do you. Good.”", "Herbata już czeka. „Za naszych czasów zarządca chodził od drzwi do drzwi. Ty też chodzisz. Dobrze.”"],
    ],
  },
  r1: {
    hitap: ["Sevim Teyze", "Sevim", "Sevim"],
    egilim: {
      temizlik: [0.5, ["O merdiveni zaten ben siliyorum.", "I'm the one mopping those stairs anyway.", "Te schody i tak myję ja."]],
      asansor: [0.4, ["O kabinde on dakika kaldım ben.", "I spent ten minutes stuck in that lift.", "Siedziałam w tej windzie dziesięć minut."]],
      arabul: [0.3, ["Konuşunca çözülür evladım.", "Talk it over, dear, and it sorts itself out.", "Porozmawiać trzeba, dziecko, i po kłopocie."]],
      ceza: [-0.25, ["Ceza yiyen komşu selamı keser.", "Fine a neighbour and he stops saying hello.", "Sąsiad po karze przestaje mówić dzień dobry."]],
      "hayvan:yasak": [-1.2, ["Kediler üşürse ben de üşürüm.", "If the cats go cold, so do I.", "Jak zmarzną koty, to i ja zmarznę."]],
      "hayvan:harca": [0.7, ["Kedi de bu binanın sakini.", "The cat lives here too.", "Kot też tu mieszka."]],
    },
    soz: { tur: "sistem", sistem: "temizlik", hedef: 66, hafta: 5, t: ["Merdiven temizliğini 66'nın üstüne çıkar.", "Get the cleaning above 66.", "Podnieś czystość powyżej 66."] },
    kapi: [
      ["Kapı aralığından bir göz, eşikten üç kedi baktı. Dördü de memnun değil.", "One eye at the crack, three cats at the sill. All four are displeased.", "Jedno oko w szparze, trzy koty na progu. Cała czwórka niezadowolona."],
      ["“Merdiveni yeni sildim,” dedi. Ayakkabına baktı.", "“I've just mopped the stairs,” she says, looking at your shoes.", "„Dopiero co umyłam schody” – mówi i patrzy na twoje buty."],
      ["“Gel evladım, Pamuk seni sevdi. O herkesi sevmez.”", "“Come in, dear. Pamuk likes you, and she doesn't like everyone.”", "„Wejdź, dziecko. Pamuk cię lubi, a ona nie lubi byle kogo.”"],
      ["Kek kesmiş, kediyi kucağına vermiş, oyunu da fısıldamış: “Senden yanayım, kimse duymasın.”", "Cake on the plate, a cat in your lap, and a whisper: “I'm on your side. Don't tell anyone.”", "Ciasto na talerzu, kot na kolanach i szept: „Jestem po twojej stronie. Nikomu ani słowa.”"],
    ],
  },
  r2: {
    hitap: ["Murat", "Murat", "Murat"],
    egilim: {
      zam: [-0.7, ["Okul taksiti var, servis parası var, bir de bu.", "School fees, the school bus, and now this.", "Czesne, szkolny autobus i jeszcze to."]],
      taksit: [0.5, ["Taksit olursa nefes alırım.", "Instalments would let me breathe.", "Raty dałyby mi złapać oddech."]],
      icra: [-0.7, ["İcra memuruna çayı sen mi koyacaksın?", "Will you be the one pouring tea for the bailiff?", "To ty zrobisz komornikowi herbatę?"]],
      faiz: [-0.5, ["Borcun da borcu mu olur?", "So now the debt has a debt?", "To teraz dług ma jeszcze dług?"]],
      su: [0.5, ["Ben kiracıyım ama tavan benim tavanım.", "I'm a tenant, but that ceiling is over my head.", "Jestem najemcą, ale ten sufit jest nad moją głową."]],
      kalici: [0.2, ["Çocuk odasına yama yapılmaz.", "You don't do patch jobs over a child's bed.", "Nad dziecięcym łóżkiem nie robi się prowizorki."]],
    },
    soz: { tur: "sistem", sistem: "su", hedef: 64, hafta: 5, t: ["Tesisatı 64'ün üstüne çıkar, tavan akmasın.", "Get the plumbing above 64 so my ceiling stays dry.", "Podnieś instalację powyżej 64, żeby sufit był suchy."] },
    kapi: [
      ["“Hesabı ben mi yapayım, sen mi yaparsın?” Elinde hesap makinesi var. Şakası yok.", "“Shall I do the sums or will you?” He's holding a calculator. He isn't joking.", "„Ja mam policzyć czy ty?” W ręku kalkulator. Nie żartuje."],
      ["Çocuklar koridorda top oynuyor. “Kısa kes,” dedi, “birazdan tavana vuracaklar.”", "The kids are playing ball in the hall. “Make it quick,” he says, “they'll hit the ceiling any minute.”", "Dzieci grają w piłkę w przedpokoju. „Szybko” – mówi – „zaraz trafią w sufit.”"],
      ["“Ben kiracıyım, ama burada yaşayan benim. Ev sahibi değil.”", "“I'm the tenant, but I'm the one who lives here. Not the landlord.”", "„Jestem najemcą, ale to ja tu mieszkam. Nie właściciel.”"],
      ["Kızı sana resim çizmiş: bina, güneş ve kocaman bir anahtar. Anahtar senmişsin.", "His daughter drew you a picture: the building, the sun and a huge key. You're the key.", "Córka narysowała ci obrazek: budynek, słońce i wielki klucz. Klucz to ty."],
    ],
  },
  r3: {
    hitap: ["Elif Hanım", "Elif", "Elif"],
    egilim: {
      yama: [-0.6, ["Faturası yoksa tamir de yoktur.", "No invoice, no repair.", "Nie ma faktury, nie ma naprawy."]],
      sozlesme: [0.5, ["Sözleşme, bakım takvimi, imza. Nihayet.", "A contract, a schedule, a signature. At last.", "Umowa, harmonogram, podpis. Nareszcie."]],
      kalici: [0.4, ["Ölçtüm: kalıcısı üç yılda ucuza geliyor.", "I ran the numbers: in three years the real fix is cheaper.", "Policzyłam: po trzech latach porządna naprawa wychodzi taniej."]],
      ertele: [-0.4, ["Ertelemek de bir karardır. Kötü bir karar.", "Putting it off is a decision too. A bad one.", "Odkładanie to też decyzja. Zła."]],
      kural: [0.2, ["Yazılı olan tartışılmaz.", "What's written down needs no arguing.", "O tym, co na piśmie, się nie dyskutuje."]],
    },
    soz: { tur: "sistem", sistem: "asansor", hedef: 68, hafta: 6, t: ["Asansörü 68'in üstüne çıkar, raporu göster.", "Get the lift above 68 and show the report.", "Podnieś windę powyżej 68 i pokaż raport."] },
    kapi: [
      ["Dizüstünü çevirdi: “Vaat ettiklerin, yaptıkların.” İkinci sütun boş.", "She turns the laptop round: “What you promised, what you did.” The second column is empty.", "Odwraca laptopa: „Co obiecałeś, co zrobiłeś.” Druga kolumna jest pusta."],
      ["“Üç dakikam var,” dedi ve gerçekten saate bastı.", "“I have three minutes,” she says, and actually starts a timer.", "„Mam trzy minuty” – mówi i naprawdę włącza stoper."],
      ["“Tablo fena değil. Bir de faturaları tarih sırasına koysan.”", "“The figures aren't bad. Now if you'd just file the invoices by date.”", "„Tabela niezła. Jeszcze gdybyś ułożył faktury według dat.”"],
      ["“İlk defa bir yöneticinin hücresi yeşil,” dedi. Elif'ten daha büyük iltifat yok.", "“That's the first manager ever to get a green cell,” she says. From Elif, there is no higher praise.", "„Pierwszy zarządca z zieloną komórką” – mówi. Większego komplementu od Elif nie będzie."],
    ],
  },
  r4: {
    hitap: ["Kemal Bey", "Kemal", "Kemal"],
    egilim: {
      cephe: [0.6, ["Dairenin değeri cepheden başlar.", "A flat's value starts at the façade.", "Wartość mieszkania zaczyna się od fasady."]],
      otopark: [0.35, ["Misafirim aracını nereye koysun?", "Where is my guest supposed to park?", "Gdzie ma zaparkować mój gość?"]],
      icra: [0.35, ["Ödemeyen, ödeyenin sırtında oturuyor.", "Those who don't pay are living off those who do.", "Kto nie płaci, siedzi na plecach tych, co płacą."]],
      taksit: [-0.25, ["Taksit, borcun kibarcasıdır.", "Instalments are just polite debt.", "Raty to dług w białych rękawiczkach."]],
      zam: [0.1, ["Az verirsen bina da az verir.", "Pay little and the building gives little.", "Mało dasz, mało dostaniesz."]],
      yama: [-0.2, ["Ucuz iş, ucuz daire.", "Cheap work makes a cheap flat.", "Tania robota, tanie mieszkanie."]],
      "cocuk:serbest": [-0.5, ["O top bir gün arabama gelecek.", "One day that ball will hit my car.", "Kiedyś ta piłka trafi w moje auto."]],
    },
    soz: { tur: "sistem", sistem: "otopark", hedef: 70, hafta: 5, t: ["Otoparkı 70'in üstüne çıkar.", "Get the car park above 70.", "Podnieś parking powyżej 70."] },
    kapi: [
      ["“Emlakçıyla konuştum,” dedi. “Bu binayı görünce fiyatı değil, konuyu değiştirdi.”", "“I spoke to an estate agent,” he says. “He saw this building and changed not the price but the subject.”", "„Rozmawiałem z pośrednikiem” – mówi. „Zobaczył budynek i zmienił nie cenę, tylko temat.”"],
      ["Saatine baktı, sonra sana baktı, sonra yine saatine.", "He looks at his watch, then at you, then at his watch again.", "Patrzy na zegarek, potem na ciebie, potem znów na zegarek."],
      ["“Girişe iki saksı koy, daire yüzde beş artar. Bedava akıl.”", "“Put two plant pots at the entrance and prices go up five per cent. Free advice.”", "„Postaw dwie donice przy wejściu, a cena wzrośnie o pięć procent. Darmowa rada.”"],
      ["Kravatını gevşetti. Kemal Bey'in kravatını gevşettiğini gören ikinci kişisin.", "He loosens his tie. You're the second person ever to see Kemal loosen his tie.", "Poluzował krawat. Jesteś drugą osobą, która to widziała."],
    ],
  },
  r5: {
    hitap: ["Ayşe", "Ayşe", "Ayşe"],
    egilim: {
      cocuk: [0.5, ["Kızım o merdivenden iniyor her sabah.", "My girl walks down those stairs every morning.", "Moja córka schodzi tymi schodami co rano."]],
      zam: [-0.5, ["Bu ay kızın botunu aldım, gerisini sen düşün.", "I bought her winter boots this month. You do the rest of the sum.", "W tym miesiącu kupiłam małej buty na zimę. Resztę policz sam."]],
      isitma: [0.4, ["Kızım montla ödev yapıyor.", "She does her homework in her coat.", "Odrabia lekcje w kurtce."]],
      taksit: [0.3, ["Bugün onun başında, yarın benim.", "Today it's her, tomorrow it could be me.", "Dziś ona, jutro mogę być ja."]],
      icra: [-0.35, ["Çocukların önünde kapıya memur gelir mi?", "A bailiff at the door, in front of the children?", "Komornik u drzwi, przy dzieciach?"]],
      su: [0.2, ["Damlayan yer çocuk odası.", "The drip is in the child's room.", "Kapie w pokoju dziecka."]],
    },
    soz: { tur: "sistem", sistem: "isitma", hedef: 64, hafta: 5, t: ["Isıtmayı 64'ün üstüne çıkar.", "Get the heating above 64.", "Podnieś ogrzewanie powyżej 64."] },
    kapi: [
      ["Geçen hafta bıraktığı notu sana geri verdi. Zarfı açılmamış. “Okumamışsın.”", "She hands back the note she left you last week. The envelope is still sealed. “You didn't read it.”", "Oddaje ci kartkę sprzed tygodnia. Koperta nieotwarta. „Nie przeczytałeś.”"],
      ["“Şikâyet değil, hatırlatma,” dedi. Bu, dokuzuncu hatırlatma.", "“It's not a complaint, it's a reminder,” she says. It is the ninth reminder.", "„To nie skarga, tylko przypomnienie” – mówi. Dziewiąte przypomnienie."],
      ["Kızı ders çalışıyor. “Sessiz konuşalım, yarın kesirlerden sınavı var.”", "Her daughter is studying. “Let's keep it down. Fractions test tomorrow.”", "Córka się uczy. „Mówmy cicho, jutro klasówka z ułamków.”"],
      ["Bu kez notta tek satır var: “Teşekkür ederim.” Altına küçük bir güneş çizilmiş.", "This time the note has one line: “Thank you.” Someone drew a small sun under it.", "Tym razem na kartce jedno zdanie: „Dziękuję.” Pod spodem małe słońce."],
    ],
  },
  r6: {
    hitap: ["Okan", "Okan", "Okan"],
    egilim: {
      kural: [-0.4, ["Ben saatli insan değilim.", "I'm not a man of set hours.", "Ja nie jestem człowiekiem od godzin."]],
      ceza: [-0.7, ["Ceza yazana matkap ucu hediyem olsun.", "Whoever writes that fine gets a drill bit as a gift.", "Kto wypisze karę, dostanie ode mnie wiertło."]],
      yasak: [-0.7, ["Kendi evimde çivi çakamayacak mıyım?", "Can't I hammer a nail in my own home?", "To ja we własnym domu gwoździa nie wbiję?"]],
      serbest: [0.6, ["Bırakın, millet evinde yaşasın.", "Let people live in their own homes.", "Dajcie ludziom mieszkać."]],
      yama: [0.25, ["Ver iki bant bir pense, hallederim.", "Give me tape and pliers, I'll sort it.", "Daj taśmę i kombinerki, załatwię."]],
      icra: [-0.6, ["Gelsinler, matkabı haczetsinler.", "Let them come. They can seize the drill.", "Niech przyjdą. Zajmą mi wiertarkę."]],
      faiz: [-0.5, ["Faizi de gece on birde alırsınız artık.", "Come collect the interest at eleven at night, then.", "To po odsetki przyjdźcie o jedenastej w nocy."]],
    },
    soz: { tur: "zamyok", hafta: 5, t: ["Beş hafta aidat artmasın.", "No dues increase for five weeks.", "Przez pięć tygodni bez podwyżki."] },
    kapi: [
      ["Matkabı kapatmadan konuştu. Dudağından okudun: “Müsait değilim.”", "He talks without switching off the drill. You read his lips: “Not a good time.”", "Mówi, nie wyłączając wiertarki. Czytasz z ust: „Nie teraz.”"],
      ["Üstü başı alçı. “Az kaldı,” dedi. Geçen kış da az kalmıştı.", "He's covered in plaster. “Nearly done,” he says. He was nearly done last winter too.", "Cały w gipsie. „Już prawie” – mówi. Zeszłej zimy też było już prawie."],
      ["“Abi bak, bu duvarı kaldırdım, içeri nefes geldi.” Taşıyıcı duvar değilmiş. İnşallah.", "“Look, I took this wall out and the place can breathe.” It wasn't load-bearing. Hopefully.", "„Patrz, wywaliłem tę ścianę i jest czym oddychać.” Nie była nośna. Oby."],
      ["Sana kendi yaptığı tabureyi verdi. Bir ayağı kısa ama niyeti uzun.", "He gives you a stool he made himself. One leg is short, but the thought is long.", "Daje ci taboret własnej roboty. Jedna noga krótsza, ale serce długie."],
    ],
  },
  r7: {
    hitap: ["Nuran Hoca", "Nuran", "Nuran"],
    egilim: {
      kural: [0.5, ["Yönetmelik madde madde burada.", "I have the rules here, clause by clause.", "Mam tu regulamin, punkt po punkcie."]],
      serbest: [-0.5, ["Serbestlik saat 22.00'de biter.", "Freedom ends at 10 p.m.", "Wolność kończy się o 22:00."]],
      ceza: [0.3, ["Kural, uygulanırsa kuraldır.", "A rule is a rule only if it's enforced.", "Zasada jest zasadą, gdy się jej przestrzega."]],
      ertele: [-0.25, ["Üç haftadır bekleyen o kâğıt benim.", "The paper that's been waiting three weeks is mine.", "Ta kartka, która czeka trzy tygodnie, jest moja."]],
      gurultu: [0.2, ["Bu binada uyumak da haktır.", "Sleep is a right in this building too.", "Sen to też prawo w tym budynku."]],
      arabul: [-0.05, ["Sözle olmaz, imza gerekir.", "Words won't do. I want signatures.", "Słowa nie wystarczą. Potrzebny podpis."]],
    },
    soz: { tur: "mesele", hafta: 4, t: ["Beni ilgilendiren meseleyi dört haftada kapat.", "Close the matter that concerns me within four weeks.", "Zamknij moją sprawę w cztery tygodnie."] },
    kapi: [
      ["Kapıya bir kâğıt daha yapıştırmış. Kırmızı kalemle düzeltilmiş hâli de senin son duyurun.", "Another notice on her door. It's your last announcement, corrected in red pen.", "Na drzwiach kolejna kartka. To twoje ostatnie ogłoszenie, poprawione na czerwono."],
      ["“Cümlenin yüklemi eksik,” dedi, panodaki yazını göstererek.", "“This sentence has no verb,” she says, pointing at your notice.", "„W tym zdaniu brakuje orzeczenia” – mówi, wskazując twoje ogłoszenie."],
      ["“Kırk yıl sınıf susturdum, bir matkabı susturamadım.”", "“Forty years I kept classrooms quiet, and I can't quiet one drill.”", "„Czterdzieści lat uciszałam klasy, a jednej wiertarki nie umiem.”"],
      ["Defterine yazdı: “Yönetici, dikkatli bir çocuk.” Senin adına bir artı koydu.", "She writes in her notebook: “The manager: an attentive child.” You get a plus.", "Zapisuje w zeszycie: „Zarządca: uważne dziecko.” Dostajesz plusa."],
    ],
  },
  r8: {
    hitap: ["Barış", "Barış", "Barış"],
    egilim: {
      otopark: [0.4, ["Motorun yeri belli olsun, gerisi hayat.", "Give my bike a spot; the rest is just life.", "Niech motor ma miejsce, reszta to życie."]],
      kargo: [0.5, ["Kapıda beklemekten kaldırımla arkadaş oldum.", "I've waited at that door so long the pavement and I are friends.", "Tyle czekałem pod tymi drzwiami, że zaprzyjaźniłem się z chodnikiem."]],
      zam: [-0.3, ["Vardiya aynı, para aynı, aidat ayrı.", "Same shift, same pay, different dues.", "Zmiana ta sama, płaca ta sama, opłata inna."]],
      guvenlik: [0.15, ["Gece üçte geliyorum, kapı kapansın isterim.", "I get home at three a.m. I'd like the door to shut.", "Wracam o trzeciej w nocy. Chcę, żeby drzwi się zamykały."]],
    },
    soz: { tur: "sistem", sistem: "otopark", hedef: 70, hafta: 5, t: ["Otoparkı 70'in üstüne çıkar, motorun yeri belli olsun.", "Get the car park above 70 so my bike has its spot.", "Podnieś parking powyżej 70, żeby motor miał miejsce."] },
    kapi: [
      ["Kaskının vizörünü indirdi. Konuşma bitti.", "He flips his visor down. The conversation is over.", "Opuszcza wizjer kasku. Koniec rozmowy."],
      ["“Ben zaten geçiciyim,” dedi. Üç yıldır geçici.", "“I'm only here temporarily,” he says. He's been temporary for three years.", "„Ja tu tylko na chwilę” – mówi. Ta chwila trwa trzy lata."],
      ["“Bütün şehrin zilini çalıyorum, benim zilimi çalan bir tek sensin.”", "“I ring every bell in this city, and you're the only one who rings mine.”", "„Dzwonię do drzwi całego miasta, a do moich dzwonisz tylko ty.”"],
      ["Paketinden sana bir lahmacun çıktı. “Müşteri almadı,” dedi. Yalan söylüyor, sıcak.", "He pulls a lahmacun from the bag for you. “Customer didn't want it.” He's lying; it's hot.", "Wyciąga z torby lahmacun dla ciebie. „Klient nie wziął.” Kłamie, jest gorący."],
    ],
  },
  r9: {
    hitap: ["Fatma Teyze", "Fatma", "Fatma"],
    egilim: {
      guvenlik: [0.35, ["Zili kim çalıyor, bileceğiz.", "We should know who's ringing the bell.", "Mamy wiedzieć, kto dzwoni."]],
      faiz: [0.25, ["Defter yalan söylemez yavrum.", "The ledger doesn't lie, dear.", "Zeszyt nie kłamie, kochanie."]],
      icra: [0.15, ["Ben uyardım, defterde yazılı.", "I warned them. It's in the ledger.", "Ostrzegałam. Jest w zeszycie."]],
      taksit: [-0.15, ["Taksiti de ben takip edeceğim, belli oldu.", "And I'll be the one chasing the instalments, I see.", "I to ja będę pilnować rat, już widzę."]],
      arabul: [0.25, ["Önce çay, sonra karar.", "Tea first, then decisions.", "Najpierw herbata, potem decyzje."]],
      zam: [-0.1, ["Artır, ama hesabını göster.", "Raise it, but show me the accounts.", "Podnieś, ale pokaż rachunki."]],
    },
    soz: { tur: "sistem", sistem: "guvenlik", hedef: 66, hafta: 5, t: ["Güvenliği 66'nın üstüne çıkar.", "Get security above 66.", "Podnieś bezpieczeństwo powyżej 66."] },
    kapi: [
      ["Çay koydu ama şekerini vermedi. Fatma Teyze'de bu, savaş ilanıdır.", "She pours you tea but withholds the sugar. From Fatma, that's a declaration of war.", "Nalewa herbaty, ale cukru nie podaje. U Fatmy to wypowiedzenie wojny."],
      ["“Senden önceki de iyi başlamıştı,” dedi, çayı karıştırarak.", "“The last one started well too,” she says, stirring.", "„Poprzedni też dobrze zaczynał” – mówi, mieszając herbatę."],
      ["“Kimin kiminle konuştuğunu ben söylemem. Ama sorarsan bilirim.”", "“I don't say who's talking to whom. But if you ask, I know.”", "„Ja nie mówię, kto z kim rozmawia. Ale jak zapytasz, to wiem.”"],
      ["Oğlunun odasını gösterdi, Almanya'dan gelen kartları. Bunu herkese göstermez.", "She shows you her son's room and his cards from Germany. She doesn't show everyone.", "Pokazuje ci pokój syna i jego kartki z Niemiec. Nie każdemu je pokazuje."],
    ],
  },
  r10: {
    hitap: ["Cemal Usta", "Cemal", "Cemal"],
    egilim: {
      "dukkan:yasak": [-0.9, ["Ocağım sönerse dumanı siz tütün.", "Put out my stove and you can make your own smoke.", "Zgaście mi piec, to sami sobie dymcie."]],
      "dukkan:harca": [0.6, ["Bacayı yapan duayı da alır.", "Fix the flue and you get my prayers too.", "Kto naprawi komin, ma moją wdzięczność."]],
      zam: [-0.35, ["Dükkân boş, kasa boş, bir aidat dolu.", "Empty shop, empty till, full bill.", "Pusty lokal, pusta kasa, tylko rachunek pełny."]],
      elektrik: [0.3, ["O pano benim duvarımın arkasında ısınıyor.", "That fuse box is heating up behind my wall.", "Ta skrzynka grzeje się za moją ścianą."]],
      temizlik: [0.1, ["Müşteri önce kapıya bakar.", "Customers look at the doorway first.", "Klient najpierw patrzy na wejście."]],
      yama: [0.15, ["Usta işi ustaya sorulur, bant yeter.", "Ask a tradesman: tape will do.", "Zapytaj fachowca: taśma wystarczy."]],
    },
    soz: { tur: "sistem", sistem: "elektrik", hedef: 68, hafta: 5, t: ["Elektriği 68'in üstüne çıkar.", "Get the electrics above 68.", "Podnieś elektrykę powyżej 68."] },
    kapi: [
      ["Kepenk yarıya inik. “Üsttekiler yemeği yer, dumanı bana bırakır.”", "The shutter is half down. “They eat the food upstairs and leave me the smoke.”", "Roleta do połowy. „Ci z góry jedzą, a dym zostawiają mnie.”"],
      ["Soğanı doğramaya devam etti. Gözü yaşlı, ama sebebi sen değilsin. Galiba.", "He keeps chopping onions. His eyes are wet, but not because of you. Probably.", "Dalej kroi cebulę. Oczy mokre, ale chyba nie przez ciebie."],
      ["“Otur, tabağın hazır. Aç karnına yönetim olmaz.”", "“Sit, your plate's ready. You can't run a building on an empty stomach.”", "„Siadaj, talerz gotowy. Na głodnego się nie zarządza.”"],
      ["Tabelanın altına senin için ufak bir yazı eklemiş: “Yöneticiye çorba bizden.”", "He's added a small line under his sign: “Soup for the manager is on us.”", "Dopisał coś pod szyldem: „Zupa dla zarządcy gratis.”"],
    ],
  },
  r11: {
    hitap: ["Leyla", "Leyla", "Leyla"],
    egilim: {
      taksit: [0.9, ["Gururumla ödeyebileceğim tek yol bu.", "It's the only way I can pay and keep my pride.", "Tylko tak mogę zapłacić i zachować twarz."]],
      faiz: [-0.8, ["Faizi çocukların beslenmesinden mi keseyim?", "Should I take the interest out of the kids' lunches?", "Mam te odsetki wziąć z kanapek dzieci?"]],
      icra: [-1, ["Kapıma memur gelirse o kapı bir daha açılmaz.", "If a bailiff comes to my door, it never opens again.", "Jak przyjdzie komornik, te drzwi się już nie otworzą."]],
      zam: [-0.85, ["Üç çocuk, bir maaş. Hesabı sen yap.", "Three children, one wage. You do the maths.", "Troje dzieci, jedna pensja. Ty policz."]],
      pahali: [-0.2, ["Bu para bizim cebimizden çıkıyor.", "That money comes out of our pockets.", "Te pieniądze idą z naszej kieszeni."]],
      arabul: [0.15, ["İnsan gibi konuşan ilk teklif bu.", "That's the first proposal that talks like a person.", "Pierwsza propozycja, która mówi po ludzku."]],
    },
    soz: { tur: "zamyok", hafta: 7, t: ["Yedi hafta aidat artmasın.", "No dues increase for seven weeks.", "Przez siedem tygodni bez podwyżki."] },
    kapi: [
      ["“Yine mi liste?” Kapıyı kapatmadı ama açmadı da.", "“The list again?” She doesn't close the door, but she doesn't open it either.", "„Znowu lista?” Drzwi nie zamyka, ale też nie otwiera."],
      ["İçeride üç çocuk aynı anda ağlıyor. “Üç dilde konuşabilirim,” dedi, “hiçbiri aidat değil.”", "Three children are crying at once. “I speak three languages,” she says. “None of them is dues.”", "Troje dzieci płacze naraz. „Mówię trzema językami” – mówi – „żaden to nie opłaty.”"],
      ["“Borcumu biliyorum. Sen sadece onu bağırarak söyleme.”", "“I know what I owe. Just don't say it out loud.”", "„Wiem, ile jestem winna. Tylko nie mów tego głośno.”"],
      ["En küçüğü sana sarıldı. Leyla ilk kez güldü: “Bu herkese gitmez.”", "The youngest hugs you. Leyla laughs for the first time: “She doesn't go to just anyone.”", "Najmłodsze cię przytula. Leyla śmieje się pierwszy raz: „Ono nie idzie do każdego.”"],
    ],
  },
  r12: {
    hitap: ["Selin", "Selin", "Selin"],
    egilim: {
      kargo: [0.5, ["Kolilerim benden çok geziyor.", "My parcels travel more than I do.", "Moje paczki podróżują więcej niż ja."]],
      "guvenlik:kamera": [-0.6, ["Koridorum dizi seti değil.", "My corridor isn't a film set.", "Mój korytarz to nie plan filmowy."]],
      yasak: [-0.4, ["Gülmeyi de yasaklayın bari.", "Why not ban laughing too?", "To zakażcie jeszcze śmiechu."]],
      kural: [-0.1, ["Kaç kural oldu, sayan var mı?", "Is anyone counting these rules?", "Ktoś jeszcze liczy te zasady?"]],
      serbest: [0.3, ["Bravo, birbirimize güveniyormuşuz.", "Bravo. Turns out we trust each other.", "Brawo, okazuje się, że sobie ufamy."]],
      icra: [-0.3, ["Üç çocuklu kapıya icra… Ciddi misiniz?", "Bailiffs for a mother of three. Are you serious?", "Komornik do matki trójki dzieci. Serio?"]],
    },
    soz: { tur: "sistem", sistem: "guvenlik", hedef: 62, hafta: 5, t: ["Kapı kilidini hallet, güvenlik 62'yi geçsin.", "Sort out the door lock; get security above 62.", "Załatw zamek w drzwiach, bezpieczeństwo powyżej 62."] },
    kapi: [
      ["“Şu an müsait değiliz.” İçeriden üç ayrı kahkaha geldi. Senin hakkındaydı.", "“We're busy right now.” Three separate laughs from inside. They were about you.", "„Teraz nie możemy.” Ze środka trzy różne śmiechy. O tobie."],
      ["“Kargocu musun?” Hayal kırıklığını saklamadı.", "“Are you the courier?” She doesn't hide her disappointment.", "„Kurier?” Nie ukrywa rozczarowania."],
      ["“Toplantı kaçta? Sabahsa ben not bırakayım.”", "“What time's the meeting? If it's morning, I'll just leave a note.”", "„O której zebranie? Jak rano, to zostawię kartkę.”"],
      ["Üç kız sana bir lakap takmış: “Merdiven Başkanı.” Sevgiyle söylüyorlar. Büyük ihtimalle.", "The three girls gave you a nickname: “President of the Stairs.” Said with love. Most likely.", "Dziewczyny dały ci ksywę: „Prezydent Schodów”. Z miłością. Chyba."],
    ],
  },
  r13: {
    hitap: ["Rıza Bey", "Rıza", "Rıza"],
    egilim: {
      cati: [0.7, ["Yağmur önce bana uğrar.", "The rain visits me first.", "Deszcz najpierw zagląda do mnie."]],
      asansor: [0.4, ["Yedinci kat. Bu oyu dizlerim kullanıyor.", "Seventh floor. My knees are casting this vote.", "Siódme piętro. Tu głosują moje kolana."]],
      kapat: [-0.8, ["Asansörü kapatırsan beni de kapatmış olursun.", "Shut the lift and you shut me in with it.", "Zamkniesz windę, to zamkniesz i mnie."]],
      ertele: [-0.35, ["Siz sonra duyarsınız. Ben şimdi ıslanıyorum.", "You'll hear about it later. I'm getting wet now.", "Wy usłyszycie później. Ja moknę teraz."]],
      yama: [-0.2, ["O bandı geçen kış da yapıştırmıştınız.", "You stuck that same tape on last winter.", "Tę taśmę kleiliście już zeszłej zimy."]],
      kalici: [0.15, ["Bir kere yapın, tam yapın.", "Do it once and do it right.", "Zróbcie raz, a porządnie."]],
    },
    soz: { tur: "sistem", sistem: "cati", hedef: 70, hafta: 5, t: ["Çatıyı 70'in üstüne çıkar.", "Get the roof above 70.", "Podnieś dach powyżej 70."] },
    kapi: [
      ["Eline bir kova tutuşturdu. “Bunu sen boşalt. Sıra sende.”", "He puts a bucket in your hand. “You empty it. It's your turn.”", "Wciska ci wiadro. „Ty wylej. Twoja kolej.”"],
      ["“Yedi kat çıktın, nefesin kesilmiş. Ben bunu her gün yapıyorum.”", "“Seven floors and you're out of breath. I do this every day.”", "„Siedem pięter i nie masz tchu. Ja tak codziennie.”"],
      ["Yağmur defterini açtı: tarih, saat, damla sayısı. Çok ciddi.", "He opens his rain diary: date, hour, number of drips. He's very serious.", "Otwiera dziennik deszczu: data, godzina, liczba kropel. Śmiertelnie poważny."],
      ["Seni terasa çıkardı. “Bak,” dedi, “buradan bakınca bina güzel.” Haklı.", "He takes you out on the terrace. “Look,” he says, “from up here the building is beautiful.” He's right.", "Zabiera cię na taras. „Patrz” – mówi – „stąd ten budynek jest piękny.” Ma rację."],
    ],
  },
  // Not on the council; they live in the building, write in the group and stay away from meetings.
  r14: { hitap: ["Melis Hanım", "Melis", "Melis"], egilim: {}, mazeret: ["Toplantıya gelmez, avukatından haber gönderir.", "Never comes to meetings; her lawyer sends word.", "Nie przychodzi na zebrania, wiadomości przysyła adwokat."] },
  r15: { hitap: ["Hakan Usta", "Hakan", "Hakan"], egilim: {}, mazeret: ["Nalburu kapatmadan toplantıya gelmez.", "Won't come to a meeting until the hardware shop closes.", "Nie przyjdzie na zebranie, póki nie zamknie sklepu."] },
};

/** Trust band used for faces and door lines: 0 angry, 1 cold, 2 fair, 3 warm. */
export const bant = (guven) => (guven < 35 ? 0 : guven < 55 ? 1 : guven < 70 ? 2 : 3);

/** Vote reasons that are not tied to one person, with a few wordings each. {a} is a name. */
export const NEDEN = {
  "guven+": [["Sana güveniyor.", "Trusts you.", "Ufa ci."], ["“Sen biliyorsan öyledir” dedi.", "“If you say so.”", "„Skoro tak mówisz.”"], ["Gözünü kırpmadan kaldırdı.", "Didn't even blink.", "Bez mrugnięcia okiem."], ["“Şimdiye kadar yanlışını görmedim.”", "“Haven't caught you out yet.”", "„Jeszcze cię na niczym nie złapano.”"]],
  "guven-": [["Sana güvenmiyor.", "Doesn't trust you.", "Nie ufa ci."], ["“Önce bir işini görelim.”", "“Let's see you do something first.”", "„Najpierw pokaż, co potrafisz.”"], ["Sen konuşurken telefonuna baktı.", "Looked at the phone while you spoke.", "Podczas twojej mowy patrzy w telefon."]],
  pahali: [["Fiyatı ağır buldu.", "Found the price steep.", "Uznaje cenę za wysoką."], ["“Bu para bizim eve bir ay yeter.”", "“That would feed my household for a month.”", "„Za to mój dom żyje miesiąc.”"], ["Rakamı duyunca su istedi.", "Asked for water at the figure.", "Na dźwięk kwoty prosi o wodę."]],
  ucuz: [["Fiyatı makul buldu.", "Found the price fair.", "Uznaje cenę za rozsądną."]],
  dosya: [["Dosyadaki rakam ikna etti.", "Won over by the figures in the file.", "Przekonały liczby z teczki."], ["Üç teklifi yan yana görünce sustu.", "Went quiet at three quotes side by side.", "Trzy oferty obok siebie zrobiły swoje."], ["“Hazırlanıp gelmişsin, helal.”", "“You did your homework. Respect.”", "„Widać przygotowanie. Szacunek.”"]],
  dosyasiz: [["Rakam görmeden el kaldırmaz.", "Won't raise a hand without seeing figures.", "Bez liczb ręki nie podniesie."], ["“Dosya nerede?”", "“Where's the file?”", "„A gdzie teczka?”"]],
  lobi: [["Kapısını çaldığını unutmadı.", "Hasn't forgotten that you knocked.", "Pamięta twoje pukanie do drzwi."], ["“Ayağıma kadar geldi, ayıp olur.”", "“You came to my door. It'd be rude not to.”", "„Pofatygowano się do mnie, nie wypada inaczej.”"]],
  soz: [["Verdiğin söze güveniyor.", "Is counting on your promise.", "Liczy na twoją obietnicę."]],
  ikna: [["Toplantıda ikna oldu.", "Was won over at the meeting.", "Zmiana zdania na zebraniu."], ["Söylediğin aklına yattı.", "What you said made sense.", "Twoje słowa trafiły do przekonania."]],
  "hafiza+": [["Geçen sefer yaptığını hatırlıyor.", "Remembers what you did last time.", "Pamięta, co zrobiłeś ostatnio."]],
  "hafiza-": [["Geçen seferi unutmadı.", "Hasn't forgotten last time.", "Poprzedni raz nie poszedł w niepamięć."]],
  rakip: [["{a} ona çoktan uğramış.", "{a} got there first.", "Wcześniej była tu rozmowa z: {a}."]],
  "dost+": [["{a} ne derse o.", "Goes along with {a}.", "Zrobi to, co {a}."], ["{a} kaldırdı, o da kaldırdı.", "{a} went, so they went too.", "Najpierw {a}, potem reszta."]],
  "dost-": [["{a} istiyorsa o istemez.", "If {a} is for it, no thanks.", "Skoro {a} jest za, to nie."]],
  "taraf+": [["Mesele onun meselesi, kapansın istiyor.", "It's their problem; they want it closed.", "To sprawa tej osoby, ma być zamknięta."], ["“Çeken bilir” dedi.", "“You'd understand if it were you.”", "„Kto tego doświadcza, ten wie.”"]],
  "taraf-": [["Bu karar ona dokunuyor.", "This decision hits them.", "Ta decyzja boli."], ["“Bunu bana mı yaptınız?”", "“And you did this to me?”", "„I to właśnie mnie?”"]],
  bikkin: [["“Yine mi aynı karar?” dedi.", "“The same decision again?”", "„Znowu ta sama decyzja?”"], ["Bu cümleyi artık ezbere biliyor.", "Knows that speech by heart.", "Zna tę mowę na pamięć."], ["“Başka fikrin yok mu?”", "“Any other ideas?”", "„A masz inny pomysł?”"], ["Elini kaldıracaktı, üşendi.", "Was going to raise a hand. Couldn't be bothered.", "Ręka już szła w górę, ale szkoda było sił."], ["“Bunu geçen ay da oyladık.”", "“We voted on this last month.”", "„Głosowaliśmy nad tym miesiąc temu.”"]],
  yapi: [["Huyu böyle.", "That's just their way.", "Taki charakter."], ["Bugün ters tarafından kalkmış.", "Got out of bed on the wrong side.", "Dziś wstało się lewą nogą."], ["Sebebini kendisi de bilmiyor.", "Doesn't know why either.", "Nikt nie wie dlaczego, łącznie z zainteresowanym."]],
  aciliyet: [["Artık bir şey yapılsın istiyor.", "Just wants something done by now.", "Chce, żeby wreszcie coś zrobić."], ["“Ne olacaksa olsun, bitsin.”", "“Whatever it takes, just end it.”", "„Wszystko jedno co, byle koniec.”"]],
  pahalilik: [["Pazara gidiyor, fiyatları biliyor.", "Does the shopping and knows the prices.", "Robi zakupy i zna ceny."]],
  kasaBos: [["Boş kasayı gözüyle gördü.", "Has seen the empty box.", "Na własne oczy: kasa pusta."]],
  // confidence votes
  "ani+": [["Bu yıl yaptıklarını unutmadı.", "Remembers what you did this year.", "Pamięta, co zrobiłeś w tym roku."]],
  "ani-": [["Bu yıl olanları unutmadı.", "Hasn't forgotten what happened this year.", "Pamięta, co się w tym roku działo."]],
  sozTuttu: [["Verdiğin sözü tuttun.", "You kept your promise.", "Twoja obietnica została dotrzymana."]],
  sozBozdu: [["Sözünü tutmadın.", "You broke your promise.", "Twoja obietnica została złamana."]],
  "bina+": [["Bina ayakta, o da farkında.", "The building stands, and they've noticed.", "Budynek stoi i to widać."]],
  "bina-": [["Binanın haline bakıyor.", "Is looking at the state of the building.", "Patrzy na stan budynku."]],
  yeni: [["“Daha yeni, bir şans verelim” diyor.", "“Still new. Let's give it a chance.”", "„To dopiero początek, dajmy szansę.”"]],
  "kasa-": [["Kasanın dibi göründü diyor.", "Says the cash box is empty.", "Mówi, że kasa świeci pustkami."]],
};

/** Outcomes of the four things you can do at a door. */
export const KAPI_SONUC = {
  "cay+": [
    ["İki bardak çay, bir saat dert. Çıkarken elini sıktı.", "Two glasses of tea, an hour of grievances. A handshake at the end.", "Dwie szklanki herbaty, godzina żalów. Na koniec uścisk dłoni."],
    ["Sen dinledin, o anlattı. Bu binada kimse bunu yapmıyor.", "You listened, they talked. Nobody else in this building does that.", "Ty słuchałeś, ktoś mówił. Nikt inny tu tego nie robi."],
    ["Konu aidattan torunlara geldi. İyiye işaret.", "The talk drifted from dues to grandchildren. A good sign.", "Rozmowa zeszła z opłat na wnuki. Dobry znak."],
    ["Bu kez hiç apartman konuşmadınız. İkinizin de hoşuna gitti.", "This time you didn't mention the building once. You both enjoyed that.", "Tym razem ani słowa o budynku. Obojgu to pasuje."],
    ["Bardağı sormadan doldurdu. Artık misafir sayılmıyorsun.", "Your glass gets filled without asking. You no longer count as a guest.", "Szklanka napełnia się bez pytania. To już nie jest wizyta gościa."],
    ["Aynı hikâyeyi bir daha anlattı. Bu sefer sonu daha iyiydi.", "The same story again. It ended better this time.", "Ta sama historia jeszcze raz. Tym razem lepiej się skończyła."],
    ["Bir süre sustunuz. İyi bir susmaydı.", "You sat in silence for a while. It was a good silence.", "Chwila milczenia. Dobrego milczenia."],
  ],
  "cay-": [
    ["Aynı kapıya ikinci çay fazla geldi. “İşin yok mu senin?”", "A second round of tea at the same door was too much. “Don't you have work to do?”", "Druga herbata w te same drzwi to za dużo. „Nie masz nic do roboty?”"],
    ["Çaydanlık daha soğumamıştı. “Sen yeni gitmemiş miydin?”", "The teapot was still warm. “Didn't you just leave?”", "Czajnik jeszcze nie wystygł. „To nie było przed chwilą?”"],
  ],
  "oy+": [
    ["“Tamam,” dedi, “elim havada olacak.”", "“Fine,” they say, “my hand will be up.”", "„Dobrze” – słyszysz – „podniosę rękę.”"],
    ["Düşündü, tarttı, başını salladı. Bir oy cepte.", "A pause, a sigh, a nod. One vote in your pocket.", "Chwila namysłu, westchnienie, skinienie. Jeden głos w kieszeni."],
    ["“Senin hatırına,” dedi. Hatırın deftere yazıldı.", "“For you,” they say. It has been noted.", "„Dla ciebie” – słyszysz. Zostało zapamiętane."],
    ["“Yazma,” dedi, “kaldıracağım.” Yazdın.", "“Don't write it down, I'll raise it.” You write it down.", "„Nie zapisuj, podniosę.” Zapisane."],
  ],
  "oy-": [
    ["“Benim oyum kapı kapı dolaşınca değişmez.”", "“My vote doesn't change because you knocked.”", "„Mojego głosu nie zmienia się pukaniem.”"],
    ["Seni dinledi, saygıyla hayır dedi. Kapı da saygıyla kapandı.", "They heard you out and politely said no. The door closed politely too.", "Wysłuchano cię i grzecznie odmówiono. Drzwi też zamknęły się grzecznie."],
    ["“Toplantıda görüşürüz.” İyi bir işaret değildi.", "“See you at the meeting.” It wasn't a good sign.", "„Do zobaczenia na zebraniu.” Nie był to dobry znak."],
  ],
  soz: [
    ["“Bunu bir kenara yazdım,” dedi. Gerçekten yazdı.", "“I've written that down.” And they really did.", "„Zapisałem to sobie.” I naprawdę zapisano."],
    ["Söz verdin. Bu binada sözün senetten uzun ömrü var.", "You gave your word. In this building a promise outlives a contract.", "Dałeś słowo. W tym budynku słowo żyje dłużej niż umowa."],
  ],
  "borc+": [
    ["Rakamı alçak sesle konuştunuz. Sekiz taksite bölündü.", "You kept your voices low about the number. Eight instalments.", "O kwocie mówiliście półgłosem. Osiem rat."],
    ["“Tamam, ilk taksit cuma.” Sesi kısık ama net.", "“All right, first instalment on Friday.” Quiet, but clear.", "„Dobrze, pierwsza rata w piątek.” Cicho, ale wyraźnie."],
  ],
  "borc-": [
    ["“Param olsa kapıyı ben çalardım.” Kapı kapandı.", "“If I had the money, I'd have knocked on your door.” It closes.", "„Gdybym miał pieniądze, sam bym do ciebie zapukał.” Drzwi się zamykają."],
    ["Borcu konuşmaya geldin, gururuna dokundun.", "You came about the debt and touched a nerve.", "Przyszedłeś w sprawie długu, a trafiłeś w dumę."],
  ],
};
