// Çete Savaşları · the six literary acquaintances (docs/npc/TarikLab_NPC_kadrosu.md, first wave).
//
// Pertev, Volfram Bey, Cino Paşa, Tuğrul Dolu, Ferhan Pala and Alime Yuvan each stand at a place of
// their own at hours of their own. Talking raises closeness (five steps, a secret at 60), they
// remember what the player did, they talk about each other, and each has one job with two ways and
// a refusal: every way pleases somebody and costs somebody else.
//
// Everybody here is an adult and invented; nobody is drawn after a living person. No way of doing
// harm is described anywhere.

import type { Player } from "./types";

/** Turkish, English, Polish. */
export type Uc = readonly [tr: string, en: string, pl: string];
export type BaglantiId = "pertev" | "volfram" | "cino" | "tugrul" | "ferhan" | "alime";
export type Yol = "a" | "b" | "red";

export interface BaglantiKayit {
  /** Closeness, 0 to 100. */
  g: number;
  /** The last five things this person remembers. */
  an: string[];
  /** The day of the last talk. */
  gun: number;
  /** How many times they have talked. */
  n: number;
  /** The job: not offered yet, open, or how it was closed. */
  q: "" | "acik" | Yol;
  /** The day the job was closed. */
  qg: number;
  /** What has already been said once: anger owed ("K"), the job remembered ("h"), gossip ("d:<who>"), the secret ("s"), the first call ("a"), the call about an open job ("g"). */
  f: string[];
  /** The sentence on the card now, as a key into the person's lines. */
  soz: string;
}

interface YolTanim {
  ad: Uc;
  /** The line the ledger keeps. */
  sonuc: Uc;
  /** Cash that has to be in the pocket. */
  bedel?: number;
  /** Stamina that has to be there, and is spent. */
  takat?: number;
  etki: { cash?: number; itibar?: number; isi?: number };
  gonul: Partial<Record<BaglantiId, number>>;
}

export interface Kisi {
  id: BaglantiId;
  ad: string;
  rol: Uc;
  yer: Uc;
  /** Reachable from this hour until that one; the span may run over midnight. */
  saat: readonly [number, number];
  tanisma: Uc;
  /** Lines for the five steps: stranger, acquaintance, friend, confidant, companion. */
  basamak: readonly [readonly Uc[], readonly Uc[], readonly Uc[], readonly Uc[], readonly Uc[]];
  sir: Uc;
  kizgin: readonly Uc[];
  /** What they say the day after their own job was closed. */
  hatir: Record<Yol, Uc>;
  /** What they say about how somebody else's job ended. */
  dedikodu: readonly { kim: BaglantiId; a: Uc; b: Uc }[];
  /** What they say when they ring. */
  ara: Uc;
  gorev: { ad: Uc; soz: Uc } & Record<Yol, YolTanim>;
}

export const ADIM: readonly Uc[] = [
  ["yabancı", "stranger", "obcy"],
  ["tanıdık", "acquaintance", "znajomy"],
  ["dost", "friend", "przyjaciel"],
  ["sırdaş", "confidant", "powiernik"],
  ["yoldaş", "companion", "towarzysz"],
];

export const BAGLANTILAR: readonly Kisi[] = [
  {
    id: "pertev",
    ad: "Pertev",
    rol: ["Ankesörlüden arayan muhbir", "Informant who calls from payphones", "Informator dzwoniący z automatów"],
    yer: ["İskele başındaki ankesörlü telefon", "The payphone by the pier", "Automat telefoniczny przy przystani"],
    saat: [22, 5],
    tanisma: ["İsmimi sorma. Sorarsan kapatırım.", "Don't ask my name. Ask and I hang up.", "Nie pytaj o imię. Zapytasz, odkładam słuchawkę."],
    basamak: [
      [
        ["Bozukluğum az. Kısa konuşacağım.", "I'm short of coins. I'll be brief.", "Mam mało drobnych. Będę mówił krótko."],
        ["Bir saniye. Biri geçti. Tamam, devam.", "One second. Someone walked past. All right, go on.", "Chwila. Ktoś przeszedł. Dobrze, dalej."],
      ],
      [
        ["Bu telefonu ezberleme. Yarın başka kulübeden ararım.", "Don't memorise this number. Tomorrow I ring from another box.", "Nie zapamiętuj tego numeru. Jutro dzwonię z innej budki."],
        ["Sana haber veriyorum ama dostun değilim. Karıştırma.", "I pass you word, but I am not your friend. Don't mix the two.", "Daję ci znać, ale nie jestem twoim przyjacielem. Nie myl tego."],
        ["Para istemiyorum. Az istiyorum. İkisi aynı şey değil.", "I don't want money. I want a little. Not the same thing.", "Nie chcę pieniędzy. Chcę niewiele. To nie to samo."],
      ],
      [
        ["Geceleri iyi uyuyorum artık. Senin sayende değil, ama sen açtığından beri.", "I sleep well at night now. Not thanks to you, but since you started picking up.", "Teraz dobrze śpię. Nie dzięki tobie, ale odkąd odbierasz."],
        ["Dinliyor musun? Güzel. Ben de dinliyorum. Üçüncü biri de dinliyor olabilir.", "Are you listening? Good. So am I. A third party may be listening too.", "Słuchasz? Dobrze. Ja też. Możliwe, że słucha ktoś trzeci."],
        ["Sesimi kalınlaştırıyorum, fark ettin mi? Etmediysen iyi.", "I'm lowering my voice, have you noticed? If not, good.", "Zniżam głos, zauważyłeś? Jeśli nie, to dobrze."],
      ],
      [
        ["Kitabı buldun mu? Bulduysan rafa ters koy. Ben anlarım.", "Did you find the book? If so, put it on the shelf upside down. I'll know.", "Znalazłeś książkę? Jeśli tak, postaw ją na półce do góry nogami. Będę wiedział."],
        ["Vicdan pahalı şey. Ben taksitle ödüyorum.", "A conscience is expensive. I pay in instalments.", "Sumienie jest drogie. Spłacam je na raty."],
        ["Bugün aramayacaktım. Elim kendiliğinden çevirdi.", "I wasn't going to call today. My hand dialled by itself.", "Miałem dziś nie dzwonić. Ręka sama wykręciła numer."],
      ],
      [
        ["Bir gün bu kulübeyi sökerlerse bil ki ben söktürdüm.", "If they ever take this box away, know that I had it done.", "Jeśli kiedyś usuną tę budkę, wiedz, że to moja robota."],
        ["İsmimi hâlâ sormadın. En çok buna güveniyorum.", "You still haven't asked my name. That is what I trust most.", "Nadal nie zapytałeś o imię. Temu ufam najbardziej."],
      ],
    ],
    sir: [
      "534. sayfa, ikinci sütun. Hangi kitap, onu bul artık. Çalıştığım adamı ben ihbar ediyorum.",
      "Page 534, second column. Which book, that's for you to find. The man I work for: I'm the one informing on him.",
      "Strona 534, druga kolumna. Która książka, to już znajdź sam. Na człowieka, u którego pracuję, donoszę ja.",
    ],
    kizgin: [
      ["Bir daha aramayacağım. Bunu geçen ay da söylemiştim.", "I won't call again. I said that last month too.", "Więcej nie zadzwonię. Mówiłem to już w zeszłym miesiącu."],
      ["Sesim tanındı mı diye üç gece uyumadım. Sana borcum bu.", "Three nights I lay awake wondering if my voice was recognised. That's what I owe you.", "Trzy noce nie spałem, bo może rozpoznano mój głos. Tyle ci zawdzięczam."],
    ],
    hatir: {
      a: ["Büroyu uyarmışsın. Benim sesimle değil, umarım.", "You warned the office. Not in my voice, I hope.", "Ostrzegłeś punkt. Mam nadzieję, że nie moim głosem."],
      b: ["Sustun. Susmayı senden öğreneceğim galiba.", "You kept quiet. I may yet learn silence from you.", "Milczałeś. Chyba nauczę się od ciebie milczeć."],
      red: ["Peçeteyi atmışsın. Olsun. Bende bir deste var.", "You threw the napkin away. Fine. I have a whole pack.", "Wyrzuciłeś serwetkę. Trudno. Mam całą paczkę."],
    },
    dedikodu: [
      {
        kim: "volfram",
        a: ["Volfram Bey'e kaseti geri götürmüşsün. O gece ilk defa ıslık çaldığını duydum.", "You took the tape back to Volfram Bey. That night I heard him whistle for the first time.", "Odniosłeś kasetę Volframowi Beyowi. Tej nocy pierwszy raz słyszałem, jak gwiżdże."],
        b: ["Kaset Tuğrul'un elindeymiş. Volfram Bey telefonlara kendi bakıyor artık. Zor arıyorum.", "The tape is in Tuğrul's hands, they say. Volfram Bey answers the phones himself now. Calling is harder.", "Podobno kasetę ma Tuğrul. Volfram Bey sam teraz odbiera telefony. Trudniej mi dzwonić."],
      },
    ],
    ara: [
      "Ankesörlüden arıyorum. Gece yarısına doğru iskele başındayım. Gelmesen de olur. Gel.",
      "I'm calling from a payphone. Towards midnight I'm by the pier. No need to come. Come.",
      "Dzwonię z automatu. Koło północy jestem przy przystani. Nie musisz przychodzić. Przyjdź.",
    ],
    gorev: {
      ad: ["Peçetedeki sayfa", "The page on the napkin", "Strona na serwetce"],
      soz: [
        "Peçeteye bir sayfa numarası yazmış: bu gece Volfram Bey'in bahis bürolarından biri basılacak. Hangisi olduğunu yalnız sen biliyorsun.",
        "He has written a page number on a napkin: one of Volfram Bey's betting offices will be raided tonight. Only you know which.",
        "Na serwetce zapisał numer strony: dziś w nocy będzie nalot na jeden z punktów zakładów Volframa Beya. Tylko ty wiesz, na który.",
      ],
      a: {
        ad: ["Büroyu uyar", "Warn the office", "Ostrzeż punkt"],
        sonuc: [
          "Büroyu uyardın; kasalar boş bulundu. Volfram Bey bir zarf yolladı. Pertev, haberin kimden çıktığı sorulur diye korkuyor.",
          "You warned the office; the tills were found empty. Volfram Bey sent an envelope. Pertev is afraid they will ask where the word came from.",
          "Ostrzegłeś punkt; kasy zastano puste. Volfram Bey przysłał kopertę. Pertev boi się, że zapytają, skąd wyszła wiadomość.",
        ],
        etki: { cash: 4000 },
        gonul: { volfram: 18, pertev: -10 },
      },
      b: {
        ad: ["Sus, baskını seyret", "Say nothing, watch the raid", "Milcz i patrz na nalot"],
        sonuc: [
          "Sustun. Ekipler bütün gece o büroyla uğraştı; senin sokağın rahat kaldı. Pertev rahat uyudu, Volfram Bey kimin bildiğini soruyor.",
          "You kept quiet. The squads were busy with that office all night; your street was left alone. Pertev slept well, Volfram Bey is asking who knew.",
          "Milczałeś. Ekipy całą noc zajmowały się tym punktem; twoja ulica miała spokój. Pertev spał spokojnie, Volfram Bey pyta, kto wiedział.",
        ],
        etki: { isi: -10 },
        gonul: { pertev: 15, volfram: -12 },
      },
      red: {
        ad: ["Peçeteyi at", "Throw the napkin away", "Wyrzuć serwetkę"],
        sonuc: [
          "Peçeteyi attın. Pertev boşuna bozukluk harcadığını düşünüyor.",
          "You threw the napkin away. Pertev thinks he wasted his coins.",
          "Wyrzuciłeś serwetkę. Pertev uważa, że zmarnował drobne.",
        ],
        etki: {},
        gonul: { pertev: -5 },
      },
    },
  },
  {
    id: "volfram",
    ad: "Volfram Bey",
    rol: ["Bahis ağının arkasındaki yaşlı adam", "The old man behind the betting ring", "Starszy pan stojący za siatką zakładów"],
    yer: ["Bahis bürosunun arka masası", "The back table of the betting office", "Stolik na zapleczu punktu zakładów"],
    saat: [14, 20],
    tanisma: ["İş bağlantısı mı arıyorsunuz? Yanlış masa, doğru adam.", "Looking for a business connection? Wrong table, right man.", "Szuka pan kontaktu w interesach? Zły stolik, właściwy człowiek."],
    basamak: [
      [
        ["Oturun. Ayakta duran adamla iş konuşmam; rahmetli babam da konuşmazdı.", "Sit down. I don't talk business with a man on his feet; neither did my late father.", "Proszę usiąść. Nie rozmawiam o interesach ze stojącym; mój świętej pamięci ojciec też nie."],
        ["Çayı demli içerim. Acele eden adam açık içer.", "I take my tea strong. A man in a hurry takes it weak.", "Piję mocną herbatę. Kto się spieszy, pije słabą."],
      ],
      [
        ["Rahmetli Arif bu masada otururdu. Çok iyi adamdı. Bir kusuru vardı: konuşurdu.", "The late Arif used to sit at this table. A very good man. One fault: he talked.", "Świętej pamięci Arif siadywał przy tym stoliku. Bardzo dobry człowiek. Miał jedną wadę: mówił."],
        ["Kol düğmelerime bakıyorsunuz. Güzel bulmanızı beklemem; hatıradır.", "You are looking at my cufflinks. I don't expect you to find them handsome; they are a keepsake.", "Patrzy pan na moje spinki. Nie oczekuję, że się spodobają; to pamiątka."],
        ["Bahis kumar değildir evladım. Kumar, sonucu bilmeden oynanır.", "Betting is not gambling, my boy. Gambling is played without knowing the result.", "Zakłady to nie hazard, mój chłopcze. W hazard gra się, nie znając wyniku."],
      ],
      [
        ["Emekli olacağım. Bunu on yıldır söylüyorum; emeklilik de sabırlı çıktı.", "I am going to retire. I've said so for ten years; retirement turns out to be patient too.", "Przejdę na emeryturę. Mówię to od dziesięciu lat; emerytura też okazała się cierpliwa."],
        ["Sizi seviyorum. Bunu söylediğim insanların çoğuna sonra çelenk yolladım.", "I'm fond of you. To most people I said that to, I later sent a wreath.", "Lubię pana. Większości ludzi, którym to powiedziałem, wysłałem potem wieniec."],
        ["Eski ölüler iyi dinler. Yenileri hâlâ itiraz ediyor.", "The old dead are good listeners. The new ones still object.", "Dawni zmarli dobrze słuchają. Nowi wciąż protestują."],
      ],
      [
        ["Cenazeye gitmem. Tabutun arkasında yürüyen herkesin resmini çekerler.", "I don't go to funerals. Everyone who walks behind the coffin gets photographed.", "Nie chodzę na pogrzeby. Fotografują każdego, kto idzie za trumną."],
        ["O maçı hatırlıyorum. Herkes hakeme baktı. Ben kasaya baktım.", "I remember that match. Everyone watched the referee. I watched the till.", "Pamiętam ten mecz. Wszyscy patrzyli na sędziego. Ja patrzyłem na kasę."],
        ["Kapıyı sizin için açık bıraktırdım. Cereyan yapıyor ama olsun.", "I had the door left open for you. There's a draught, but never mind.", "Kazałem zostawić dla pana otwarte drzwi. Jest przeciąg, ale trudno."],
      ],
      [
        ["Emekli olursam bu masayı size bırakırım. Çayı demli için.", "If I retire, I leave this table to you. Take your tea strong.", "Jeśli przejdę na emeryturę, zostawię panu ten stolik. Proszę pić mocną herbatę."],
        ["Benim için çelenk yollamayın. Gelin. Hayattayken.", "Don't send a wreath for me. Come. While I'm alive.", "Proszę nie wysyłać mi wieńca. Proszę przyjść. Póki żyję."],
      ],
    ],
    sir: [
      "Dostluk adam hayattayken gösterilir. Sonrasında ben gelmem. Bir şampiyonluk maçını da ben satın aldım; bunu da hayattayken söylüyorum.",
      "Friendship is shown while the man is alive. Afterwards I don't come. And I bought a championship match; that too I'm telling you while alive.",
      "Przyjaźń okazuje się, póki człowiek żyje. Potem nie przychodzę. I to ja kupiłem mecz o mistrzostwo; to też mówię za życia.",
    ],
    kizgin: [
      ["Kapıyı kapat. Ben yaşlıyım, cereyanda kalıyorum. Sen de kalma.", "Shut the door. I'm old, I'm sitting in the draught. Don't you sit in it too.", "Zamknij drzwi. Jestem stary, siedzę w przeciągu. Ty w nim nie siedź."],
      ["Sizi severdim. Geçmiş zaman kullandığıma dikkat edin.", "I was fond of you. Note the past tense.", "Lubiłem pana. Proszę zwrócić uwagę na czas przeszły."],
    ],
    hatir: {
      a: ["Kaset güzel yandı. Eski şeyler iyi yanar.", "The tape burned nicely. Old things burn well.", "Kaseta ładnie się spaliła. Stare rzeczy dobrze się palą."],
      b: ["Kaseti o çocuğa vermişsiniz. Cesur. Cesurları da severim; kısa sürer.", "You gave the tape to that boy. Brave. I'm fond of brave men too; it never lasts.", "Dał pan kasetę temu chłopcu. Odważnie. Odważnych też lubię; krótko to trwa."],
      red: ["Tavan arasına çıkmadınız. Dizleriniz mi ağrıyor, vicdanınız mı?", "You didn't go up to the attic. Is it your knees that ache, or your conscience?", "Nie wszedł pan na strych. Bolą pana kolana czy sumienie?"],
    },
    dedikodu: [
      {
        kim: "pertev",
        a: ["Büromu biri uyarmış. Size teşekkür etmiyorum; teşekkür iz bırakır.", "Someone warned my office. I'm not thanking you; thanks leave a trace.", "Ktoś ostrzegł mój punkt. Nie dziękuję panu; podziękowania zostawiają ślad."],
        b: ["Büromu bastılar. Biri biliyordu ve sustu. Susan adamı da hatırlarım.", "They raided my office. Somebody knew and kept quiet. I remember quiet men too.", "Zrobili nalot na mój punkt. Ktoś wiedział i milczał. Milczących też pamiętam."],
      },
    ],
    ara: [
      "Öğleden sonra arka masadayım. Çay benden. Konuşacak eski bir mesele var.",
      "In the afternoon I'm at the back table. The tea is on me. There is an old matter to discuss.",
      "Po południu jestem przy stoliku na zapleczu. Herbata na mój koszt. Jest stara sprawa do omówienia.",
    ],
    gorev: {
      ad: ["Şikenin kaydı", "The record of the fix", "Nagranie ustawionego meczu"],
      soz: [
        "O şampiyonluk maçının pazarlığı bir kasete kaydedilmiş; kaset eski bir büronun tavan arasında. Volfram Bey geri istiyor. O maçta her şeyini kaybeden Tuğrul da istiyor.",
        "The bargaining for that championship match was recorded on a tape; the tape is in the attic of an old office. Volfram Bey wants it back. So does Tuğrul, who lost everything on that match.",
        "Targ o tamten mecz o mistrzostwo nagrano na kasecie; kaseta leży na strychu starego punktu. Chce jej Volfram Bey. Chce jej też Tuğrul, który na tym meczu stracił wszystko.",
      ],
      a: {
        ad: ["Kaseti Volfram Bey'e götür", "Take the tape to Volfram Bey", "Zanieś kasetę Volframowi Beyowi"],
        sonuc: [
          "Kaseti Volfram Bey'e verdin. Sobaya attı, zarfı uzattı. Tuğrul duydu; sana uzun uzun baktı.",
          "You gave the tape to Volfram Bey. He put it in the stove and held out an envelope. Tuğrul heard; he gave you a long look.",
          "Oddałeś kasetę Volframowi Beyowi. Wrzucił ją do pieca i podał kopertę. Tuğrul się dowiedział; długo na ciebie patrzył.",
        ],
        etki: { cash: 8000 },
        gonul: { volfram: 20, tugrul: -12 },
      },
      b: {
        ad: ["Kaseti Tuğrul'a ver", "Give the tape to Tuğrul", "Daj kasetę Tuğrulowi"],
        sonuc: [
          "Kaseti Tuğrul'a verdin. Para almadı, vermedi; adını masada andı. Volfram Bey çayını yarım bıraktı.",
          "You gave the tape to Tuğrul. He took no money and gave none; he spoke your name at the table. Volfram Bey left his tea half drunk.",
          "Oddałeś kasetę Tuğrulowi. Nie wziął pieniędzy i nie dał; wymienił twoje imię przy stole. Volfram Bey nie dopił herbaty.",
        ],
        etki: { itibar: 5 },
        gonul: { tugrul: 18, volfram: -15 },
      },
      red: {
        ad: ["Tavan arasına çıkma", "Stay out of the attic", "Nie wchodź na strych"],
        sonuc: [
          "Kaset tavan arasında kaldı. Volfram Bey sabırlıdır; unutkan değildir.",
          "The tape stayed in the attic. Volfram Bey is patient; he is not forgetful.",
          "Kaseta została na strychu. Volfram Bey jest cierpliwy; zapominalski nie jest.",
        ],
        etki: {},
        gonul: { volfram: -4 },
      },
    },
  },
  {
    id: "cino",
    ad: "Cino Paşa",
    rol: ["Eski mahkûm, sokak kuklacısı", "Former convict, street puppeteer", "Były więzień, uliczny lalkarz"],
    yer: ["Meydandaki kukla perdesi", "The puppet booth in the square", "Budka kukiełkowa na placu"],
    saat: [11, 18],
    tanisma: ["Cino'nun kitabı bitmedi. Hayatı bitmedi ki bitsin.", "Cino's book isn't finished. How could it be, when his life isn't?", "Książka Cina nie jest skończona. Jak ma być, skoro życie się nie skończyło?"],
    basamak: [
      [
        ["Cino yabancıyla konuşmaz. Kukla konuşur. Kuklaya sor.", "Cino doesn't talk to strangers. The puppet does. Ask the puppet.", "Cino nie rozmawia z obcymi. Rozmawia kukiełka. Pytaj kukiełkę."],
        ["Gösteri bedava. Şapka bedava değil.", "The show is free. The hat is not.", "Przedstawienie jest darmowe. Kapelusz nie."],
      ],
      [
        ["Cino bugün üç bölüm yazdı. İkisinde haklı çıkıyor.", "Cino wrote three chapters today. In two of them he turns out to be right.", "Cino napisał dziś trzy rozdziały. W dwóch wychodzi na to, że ma rację."],
        ["Bu kuklanın bir gözü boyalı. Öbürüyle Cino'ya bakıyor.", "This puppet has one painted eye. With the other it watches Cino.", "Ta kukiełka ma jedno oko malowane. Drugim patrzy na Cina."],
        ["Kürek çekmiş adam sandalda rahat oturamaz. Cino o yüzden ayakta.", "A man who has pulled an oar never sits easy in a boat. That's why Cino stands.", "Kto raz wiosłował, nie usiądzie spokojnie w łodzi. Dlatego Cino stoi."],
      ],
      [
        ["Cino seni kitaba koydu. Küçük bir bölüm. Büyütmek senin elinde.", "Cino has put you in the book. A small chapter. Making it bigger is up to you.", "Cino wpisał cię do książki. Mały rozdział. Od ciebie zależy, czy urośnie."],
        ["Meydanda biri Cino'ya uzun baktı. Cino perdeyi iki parmak indirdi.", "Someone in the square looked at Cino too long. Cino lowered the screen two fingers.", "Ktoś na placu za długo patrzył na Cina. Cino opuścił zasłonę o dwa palce."],
        ["Nankör derler Cino'ya. Doğrudur. Ama bunu ilk kendisi yazdı.", "They call Cino ungrateful. True. But he was the first to write it down.", "Mówią, że Cino jest niewdzięczny. Prawda. Ale pierwszy sam to zapisał."],
      ],
      [
        ["Cino'nun gerçek adı sandığın dibinde. Üstünde kuklalar yatıyor.", "Cino's real name is at the bottom of the chest. The puppets lie on top of it.", "Prawdziwe imię Cina leży na dnie skrzyni. Na nim leżą kukiełki."],
        ["Basacak matbaa bulunursa kitabın adı hazır: Cino Paşa'nın Hayatı, Kendi Kaleminden.", "If a printer is ever found, the title is ready: The Life of Cino Paşa, From His Own Pen.", "Jeśli znajdzie się drukarz, tytuł jest gotowy: Życie Cina Paszy, jego własnym piórem."],
        ["Cino iyiliği unutur. Kötülüğü de unutur. Adil adamdır.", "Cino forgets a kindness. He forgets a wrong as well. A fair man.", "Cino zapomina dobro. Zło też zapomina. Sprawiedliwy człowiek."],
      ],
      [
        ["Son bölümü sen oku. Cino kendi sonunu okuyamıyor, gülüyor.", "You read the last chapter. Cino can't read his own ending; he laughs.", "Ostatni rozdział przeczytaj ty. Cino nie umie czytać własnego końca, śmieje się."],
        ["Perde kapanınca sandığı sen taşı. Cino bunu kimseye demedi.", "When the screen comes down, you carry the chest. Cino has said that to nobody else.", "Kiedy zasłona opadnie, ty poniesiesz skrzynię. Cino nikomu innemu tego nie powiedział."],
      ],
    ],
    sir: [
      "Beni kurtaranı soydum. Kitabın en kötü bölümü orası. Cino hâlâ aranıyor; perde o yüzden bu kadar yüksek.",
      "I robbed the man who set me free. That is the worst chapter of the book. Cino is still wanted; that is why the screen is so high.",
      "Okradłem tego, który mnie uwolnił. To najgorszy rozdział książki. Cino jest wciąż poszukiwany; dlatego zasłona jest tak wysoka.",
    ],
    kizgin: [
      ["Perde kapandı! Soruları kuklaya sorun.", "The screen is down! Put your questions to the puppet.", "Zasłona opadła! Pytania proszę kierować do kukiełki."],
      ["Cino seni kitaptan çıkardı. Dipnot bile değilsin.", "Cino has taken you out of the book. You are not even a footnote.", "Cino wykreślił cię z książki. Nie jesteś nawet przypisem."],
    ],
    hatir: {
      a: ["Cino dün gece bir bölüm yazdı: 'Sandığı açan ve susan adam.' Güzel bölüm.", "Cino wrote a chapter last night: 'The man who opened the chest and kept quiet.' A fine chapter.", "Cino napisał wczoraj rozdział: „Człowiek, który otworzył skrzynię i milczał”. Ładny rozdział."],
      b: ["Cino'yu tefeciye sattın. Cino bunu yazacak. Küçük harflerle.", "You sold Cino to the moneylender. Cino will write it down. In small letters.", "Sprzedałeś Cina lichwiarce. Cino to zapisze. Małymi literami."],
      red: ["Sandığa dokunmadın. Cino buna saygı mı diyecek korku mu, karar veremedi.", "You didn't touch the chest. Cino can't decide whether to call it respect or fear.", "Nie tknąłeś skrzyni. Cino nie może się zdecydować, czy nazwać to szacunkiem, czy strachem."],
    },
    dedikodu: [
      {
        kim: "tugrul",
        a: ["Tuğrul'u masada yenmişsin. Cino bunu yazdı; Tuğrul'un bakışını yazamadı, kâğıt yetmedi.", "You beat Tuğrul at the table. Cino wrote it down; he couldn't write Tuğrul's look, the paper ran out.", "Ograłeś Tuğrula przy stole. Cino to zapisał; spojrzenia Tuğrula nie zdołał, zabrakło papieru."],
        b: ["Annesinin kapısı! Cino'nun kitabında en çok okunacak bölüm. Tuğrul okumasın.", "His mother's door! The most-read chapter of Cino's book. Tuğrul had better not read it.", "Drzwi jego matki! Najchętniej czytany rozdział książki Cina. Oby Tuğrul go nie przeczytał."],
      },
    ],
    ara: [
      "Cino meydanda, öğleden akşama. Kuklanın sana diyeceği var.",
      "Cino is in the square, noon till evening. The puppet has something to tell you.",
      "Cino jest na placu, od południa do wieczora. Kukiełka ma ci coś do powiedzenia.",
    ],
    gorev: {
      ad: ["Sandıktaki motosiklet", "The motorbike in the chest", "Motocykl w skrzyni"],
      soz: [
        "Adamının çalınan motosikleti kukla sandığında, parçalara ayrılmış duruyor. Cino onu Alime Yuvan'a rehin vermiş; rehin kâğıdı Alime'de.",
        "Your man's stolen motorbike lies in the puppet chest, taken to pieces. Cino pawned it to Alime Yuvan; she holds the pawn ticket.",
        "Skradziony motocykl twojego człowieka leży w skrzyni z kukiełkami, rozebrany na części. Cino zastawił go u Alime Yuvan; kwit zastawny ma ona.",
      ],
      a: {
        ad: ["Motosikleti al, Cino'yu bırak", "Take the bike, let Cino be", "Weź motocykl, Cina zostaw"],
        sonuc: [
          "Motosikleti aldın, Cino'yu kimseye söylemedin. Cino şapkasını çıkardı. Alime'nin elinde karşılıksız bir kâğıt kaldı.",
          "You took the motorbike and told nobody about Cino. Cino took off his hat. Alime is left holding a worthless ticket.",
          "Zabrałeś motocykl i nikomu nie powiedziałeś o Cinie. Cino zdjął kapelusz. Alime została z kwitem bez pokrycia.",
        ],
        etki: { itibar: 3 },
        gonul: { cino: 18, alime: -10 },
      },
      b: {
        ad: ["Sandığı Alime'ye teslim et", "Hand the chest to Alime", "Oddaj skrzynię Alime"],
        sonuc: [
          "Sandığı Alime'ye götürdün; bulana düşen payı saydı. Cino o gece perdeyi kurmadı.",
          "You took the chest to Alime; she counted out the finder's share. Cino did not put up his screen that night.",
          "Zaniosłeś skrzynię do Alime; odliczyła znaleźne. Tej nocy Cino nie rozstawił zasłony.",
        ],
        etki: { cash: 3500 },
        gonul: { alime: 15, cino: -16 },
      },
      red: {
        ad: ["Sandığı açma", "Leave the chest shut", "Nie otwieraj skrzyni"],
        sonuc: [
          "Sandığı açmadın. Adamın yürüyerek geziyor; Cino sana bakmadan oynuyor.",
          "You did not open the chest. Your man goes about on foot; Cino performs without looking at you.",
          "Nie otworzyłeś skrzyni. Twój człowiek chodzi pieszo; Cino gra, nie patrząc na ciebie.",
        ],
        etki: {},
        gonul: { cino: -4 },
      },
    },
  },
  {
    id: "tugrul",
    ad: "Tuğrul Dolu",
    rol: ["Kumarbaz", "Gambler", "Hazardzista"],
    yer: ["Üçüncü katın pencere pervazı", "The window ledge on the third floor", "Parapet okna na trzecim piętrze"],
    saat: [20, 3],
    tanisma: ["Üçüncü katın dışına oturur, içerim. Kim bahse giriyor?", "I sit outside the third floor and drink. Who's betting?", "Siadam za oknem na trzecim piętrze i piję. Kto się zakłada?"],
    basamak: [
      [
        ["Bakıyorum. Konuşmam gerekirse söylerim.", "I'm looking. If I need to speak, I'll say so.", "Patrzę. Jeśli będę musiał mówić, powiem."],
        ["Masaya oturmadan önce çıkışa bak. Ben bakmam. Sen bak.", "Before you sit at the table, look for the way out. I don't. You should.", "Zanim siądziesz do stołu, spójrz, gdzie wyjście. Ja nie patrzę. Ty patrz."],
      ],
      [
        ["Korkmuyorsun. Ya cesursun ya anlamadın. İkisi de işime gelir.", "You're not afraid. Either you're brave or you haven't understood. Both suit me.", "Nie boisz się. Albo jesteś odważny, albo nie zrozumiałeś. Jedno i drugie mi pasuje."],
        ["Kâğıt adil dağılır. Adil olmayan, kimin oturduğudur.", "The cards are dealt fairly. What isn't fair is who sits down.", "Karty rozdaje się uczciwie. Nieuczciwe jest to, kto siada."],
        ["Pazar günleri oynamam. Sebebini sorma.", "I don't play on Sundays. Don't ask why.", "W niedziele nie gram. Nie pytaj dlaczego."],
      ],
      [
        ["Pazar günü anneme giderim. Kız kardeşim börek yapar. Şimdi biliyorsun.", "On Sundays I go to my mother's. My sister bakes börek. Now you know.", "W niedzielę jeżdżę do matki. Siostra piecze börek. Teraz już wiesz."],
        ["Sana uzun bakmıyorum artık. Bu iyi bir şey.", "I no longer give you the long look. That is a good thing.", "Już nie patrzę na ciebie długo. To dobrze."],
        ["Kaybedeni severim. Kaybetmeyi bilmeyeni sevmem.", "I like a loser. I don't like a man who can't lose.", "Lubię przegranych. Nie lubię tych, którzy nie umieją przegrywać."],
      ],
      [
        ["Bir kere birine inanacağım. Bütün kalbimle. Henüz bulamadım; aramayı da bırakmadım.", "One day I'll believe in someone. With my whole heart. I haven't found them yet; I haven't stopped looking either.", "Kiedyś komuś uwierzę. Całym sercem. Jeszcze nie znalazłem; szukać też nie przestałem."],
        ["Pencerede otururum çünkü oradan annemin sokağı görünmez.", "I sit in the window because my mother's street can't be seen from there.", "Siedzę w oknie, bo stamtąd nie widać ulicy mojej matki."],
        ["Kazandığım paranın yarısı bir zarfa girer. Zarfın üstünde yazı yok.", "Half of what I win goes into an envelope. Nothing is written on the envelope.", "Połowa wygranej trafia do koperty. Na kopercie nic nie jest napisane."],
      ],
      [
        ["Sana borcum yok. İlk defa bunu üzülerek söylüyorum.", "I owe you nothing. For the first time I say it with regret.", "Nic ci nie jestem winien. Pierwszy raz mówię to z żalem."],
        ["Pazar günü gel. Börek var. Ne iş yaptığını sorarlarsa memur de.", "Come on Sunday. There's börek. If they ask what you do, say you're a clerk.", "Przyjdź w niedzielę. Będzie börek. Jak zapytają, czym się zajmujesz, powiedz, że jesteś urzędnikiem."],
      ],
    ],
    sir: [
      "Annem duymasın. Gerisi duyabilir. Annemle kız kardeşim beni melek sanıyor.",
      "My mother mustn't hear. The rest may. My mother and my sister think I'm an angel.",
      "Matka nie może się dowiedzieć. Reszta może. Matka i siostra mają mnie za anioła.",
    ],
    kizgin: [
      ["Kırk üç. Masadaki kâğıtların toplamı. Borcun o kadar bin.", "Forty-three. The sum of the cards on the table. That's how many thousand you owe.", "Czterdzieści trzy. Suma kart na stole. Tyle tysięcy jesteś winien."],
      ["Sana yine uzun bakıyorum. Fark etmişsindir.", "I'm giving you the long look again. You'll have noticed.", "Znowu patrzę na ciebie długo. Pewnie zauważyłeś."],
    ],
    hatir: {
      a: ["O gece iyi oynadın. Yırtarken elin titremedi. Baktım.", "You played well that night. Your hand didn't shake when you tore it. I watched.", "Dobrze grałeś tamtej nocy. Ręka ci nie drżała, kiedy darłeś. Patrzyłem."],
      b: ["Annemin kapısına gittin. O sokağa bir daha girersen bakmam. Yürürüm.", "You went to my mother's door. Set foot in that street again and I won't look. I'll walk.", "Poszedłeś pod drzwi mojej matki. Jeśli jeszcze raz wejdziesz na tę ulicę, nie będę patrzył. Ruszę."],
      red: ["Çocuk gitti. Sen karışmadın. Ben de kendime karışmadım.", "The boy has gone. You kept out of it. I kept out of myself too.", "Chłopak wyjechał. Ty się nie wtrąciłeś. Ja też nie wtrąciłem się w samego siebie."],
    },
    dedikodu: [
      {
        kim: "volfram",
        a: ["Kaseti yaşlı adama vermişsin. O maçta babamın dükkânı gitti. Bilgin olsun.", "You gave the tape to the old man. My father's shop went on that match. Just so you know.", "Oddałeś kasetę staremu. Na tym meczu przepadł sklep mojego ojca. Żebyś wiedział."],
        b: ["Kaset bende. Dinlemedim. Elimde olması yetiyor.", "I have the tape. I haven't listened to it. Holding it is enough.", "Kaseta jest u mnie. Nie słuchałem jej. Wystarczy, że ją mam."],
      },
    ],
    ara: [
      "Gece üçüncü kattayım. Pencere açık. Bir senet meselesi var.",
      "At night I'm on the third floor. The window is open. There's the matter of a note.",
      "W nocy jestem na trzecim piętrze. Okno otwarte. Jest sprawa weksla.",
    ],
    gorev: {
      ad: ["Delikanlının senedi", "The lad's note", "Weksel chłopaka"],
      soz: [
        "Tuğrul bir delikanlıyı masada bitirdi; çocuk yirmi yaşında, senedi Tuğrul'un cebinde. Senet bahis bürosuna gidecek; Volfram Bey payını bekliyor.",
        "Tuğrul finished a lad at the table; the boy is twenty and his note is in Tuğrul's pocket. The note is headed for the betting office; Volfram Bey is waiting for his cut.",
        "Tuğrul wykończył przy stole chłopaka; ma dwadzieścia lat, a jego weksel leży w kieszeni Tuğrula. Weksel ma trafić do punktu zakładów; Volfram Bey czeka na swoją dolę.",
      ],
      a: {
        ad: ["Masaya otur, senedi geri kazan", "Sit down and win the note back", "Usiądź do stołu i odegraj weksel"],
        sonuc: [
          "Masaya oturdun, sabaha kadar kalkmadın; senedi kazandın, yırttın. Tuğrul ilk defa birine uzun değil, iyi baktı. Volfram Bey payını alamadı.",
          "You sat down at the table and didn't get up till morning; you won the note and tore it up. For the first time Tuğrul gave someone not a long look but a good one. Volfram Bey didn't get his cut.",
          "Usiadłeś do stołu i nie wstałeś do rana; wygrałeś weksel i podarłeś go. Tuğrul pierwszy raz spojrzał na kogoś nie długo, lecz dobrze. Volfram Bey nie dostał swojej doli.",
        ],
        takat: 6,
        etki: { itibar: 4 },
        gonul: { tugrul: 18, volfram: -10 },
      },
      b: {
        ad: ["Senedi annesinin kapısına götür", "Take the note to his mother's door", "Zanieś weksel pod drzwi jego matki"],
        sonuc: [
          "Senetle annesinin kapısına gittin; zili çalmadan Tuğrul yetişti, senedi kendi yırttı. Delikanlı kurtuldu. Cino bunu kitabına yazıyor; Tuğrul unutmayacak.",
          "You went to his mother's door with the note; before you rang, Tuğrul caught up and tore it himself. The lad is free. Cino is writing it into his book; Tuğrul won't forget.",
          "Poszedłeś z wekslem pod drzwi jego matki; zanim zadzwoniłeś, Tuğrul cię dogonił i sam go podarł. Chłopak jest wolny. Cino wpisuje to do książki; Tuğrul nie zapomni.",
        ],
        etki: { itibar: 2 },
        gonul: { tugrul: -20, cino: 10 },
      },
      red: {
        ad: ["Kumar borcu kumar borcudur", "A gambling debt is a gambling debt", "Dług karciany to dług karciany"],
        sonuc: [
          "Karışmadın. Delikanlı şehirden gitti; Volfram Bey payını aldı. Tuğrul pencerede bir şişe daha bitirdi.",
          "You kept out of it. The lad left town; Volfram Bey got his cut. Tuğrul finished another bottle in the window.",
          "Nie wtrąciłeś się. Chłopak wyjechał z miasta; Volfram Bey dostał swoją dolę. Tuğrul opróżnił w oknie kolejną butelkę.",
        ],
        etki: {},
        gonul: { tugrul: -3, volfram: 6 },
      },
    },
  },
  {
    id: "ferhan",
    ad: "Ferhan Pala",
    rol: ["Kaçak şair, kendi vergisini toplar", "Fugitive poet who collects his own tax", "Zbiegły poeta, sam ściąga swój podatek"],
    yer: ["Sırt yolundaki çınar", "The plane tree on the ridge road", "Platan przy drodze na grzbiecie"],
    saat: [5, 11],
    tanisma: ["Yılda on iki bin yeter. Fazlasını çalarsam hırsız olurum.", "Twelve thousand a year is enough. If I stole more, I'd be a thief.", "Dwanaście tysięcy rocznie wystarczy. Gdybym ukradł więcej, byłbym złodziejem."],
    basamak: [
      [
        ["Dur yolcu. Korkma; makbuz defterim yanımda.", "Halt, traveller. Don't be afraid; I have my receipt book with me.", "Stój, podróżny. Nie bój się; mam przy sobie kwitariusz."],
        ["Benden kaçan çok olur. Makbuzumdan kaçan olmadı.", "Many run from me. Nobody has yet run from my receipt.", "Wielu przede mną ucieka. Przed moim pokwitowaniem nie uciekł nikt."],
      ],
      [
        ["Beş çocuğum var. Beşi de sabah aç uyanıyor, akşam tok yatıyor. Arası benim işim.", "I have five children. All five wake hungry and go to bed fed. What lies between is my work.", "Mam pięcioro dzieci. Cała piątka budzi się głodna i kładzie się syta. To, co pomiędzy, to moja praca."],
        ["Zenginden alırım, yazarım. Yazmadan alırsam uykum kaçar.", "I take from the rich and write it down. If I take without writing, I can't sleep.", "Biorę od bogatych i zapisuję. Jeśli wezmę bez zapisu, nie mogę spać."],
        ["Şiir okuyayım mı? Kısa. Soygundan kısa.", "Shall I recite a poem? It's short. Shorter than a robbery.", "Powiedzieć wiersz? Krótki. Krótszy niż napad."],
      ],
      [
        ["Defterimde senin adın var. Karşısında borç yazmıyor. Bu, övgüdür.", "Your name is in my ledger. No debt is written beside it. That is praise.", "Twoje imię jest w mojej księdze. Obok nie ma długu. To pochwała."],
        ["Devrim olursa ilk iş makbuzları geri ödeyeceğim. Faizsiz. Faiz zulümdür.", "If the revolution comes, the first thing I'll do is pay back the receipts. Without interest. Interest is tyranny.", "Jeśli przyjdzie rewolucja, najpierw spłacę pokwitowania. Bez odsetek. Odsetki to tyrania."],
        ["Bu ay on bir bin topladım. Bin eksik. Fazla olmasından iyidir.", "This month I collected eleven thousand. A thousand short. Better than a thousand over.", "W tym miesiącu zebrałem jedenaście tysięcy. Tysiąc za mało. Lepiej niż tysiąc za dużo."],
      ],
      [
        ["En çok fazladan almaktan korkarım. Bir kuruş fazla, beni onlara benzetir.", "What I fear most is taking too much. One kuruş over makes me like them.", "Najbardziej boję się wziąć za dużo. Jeden grosz ponad miarę upodabnia mnie do nich."],
        ["Küçük kızım okumayı makbuzlardan öğrendi. İlk kelimesi 'alınmıştır' oldu.", "My youngest learned to read from the receipts. Her first word was 'received'.", "Najmłodsza nauczyła się czytać z pokwitowań. Jej pierwsze słowo brzmiało „otrzymano”."],
        ["Şiirlerimi yazmam. Yazarsam bulurlar. Ezberimde ve ağaçlarda.", "I don't write my poems down. If I did, they'd find them. They are in my head and in the trees.", "Wierszy nie zapisuję. Gdybym zapisał, znaleźliby je. Są w mojej pamięci i w drzewach."],
      ],
      [
        ["Defterin son sayfasını sana bıraktım. Bana bir şey olursa borçları sen dağıt.", "I've left the last page of the ledger to you. If anything happens to me, you pay out the debts.", "Ostatnią stronę księgi zostawiłem tobie. Gdyby mi się coś stało, ty rozdasz długi."],
        ["Sana bir dize borçluyum. Yazdım; çınarın kuzey yüzünde.", "I owe you a line of verse. I've written it; on the north face of the plane tree.", "Jestem ci winien wers. Napisałem; na północnej stronie platana."],
      ],
    ],
    sir: [
      "En iyi şiirlerimi ağaçlar biliyor. Kime ne borcum varsa kuruşu kuruşuna yazıyorum; defter çınarın kovuğunda.",
      "The trees know my best poems. Whatever I owe anyone, I write down to the last kuruş; the ledger is in the hollow of the plane tree.",
      "Moje najlepsze wiersze znają drzewa. Co komu jestem winien, zapisuję co do grosza; księga leży w dziupli platana.",
    ],
    kizgin: [
      ["Zalime karşı dizem de var, planım da. Dizem daha iyi.", "Against a tyrant I have a verse and a plan. The verse is better.", "Na tyrana mam i wers, i plan. Wers jest lepszy."],
      ["Adının karşısına bir rakam yazdım. Silmesi senin elinde.", "I've written a figure beside your name. Wiping it out is up to you.", "Obok twojego imienia zapisałem liczbę. Od ciebie zależy, czy ją wymażę."],
    ],
    hatir: {
      a: ["İmzan defterde. Okunaklı. Dürüst adamın imzası okunur.", "Your signature is in the ledger. Legible. An honest man's signature can be read.", "Twój podpis jest w księdze. Czytelny. Podpis uczciwego człowieka da się przeczytać."],
      b: ["Çocuklarımın parasını aldın. Makbuz bile bırakmadın. Ben sana bırakıyorum: alınmıştır.", "You took my children's money. You didn't even leave a receipt. I'm leaving you one: received.", "Zabrałeś pieniądze moich dzieci. Nie zostawiłeś nawet pokwitowania. Ja ci zostawiam: otrzymano."],
      red: ["Ne aldın ne imzaladın. Defterde böyle bir sütun yoktu; açtım.", "You neither took nor signed. The ledger had no column for that; I've opened one.", "Ani nie wziąłeś, ani nie podpisałeś. W księdze nie było takiej rubryki; założyłem."],
    },
    dedikodu: [
      {
        kim: "alime",
        a: ["Tefeciye faiz ödemişsin. Faiz zulümdür. Bu seferlik yazmıyorum.", "You paid the moneylender interest. Interest is tyranny. This once I'm not writing it down.", "Zapłaciłeś lichwiarce odsetki. Odsetki to tyrania. Tym razem nie zapisuję."],
        b: ["Saat sahibine döndü, kasada makbuzum duruyor. İyi bir sabahtı.", "The watch went back to its owner, and my receipt lies in the strongbox. That was a good morning.", "Zegarek wrócił do właścicielki, a w kasie leży moje pokwitowanie. To był dobry ranek."],
      },
    ],
    ara: [
      "Sabah erkenden çınarın altındayım. Makbuz defterim yanımda; soracağım bir hesap var.",
      "Early in the morning I'm under the plane tree. I have my receipt book; there's an account to ask about.",
      "Wczesnym rankiem jestem pod platanem. Mam kwitariusz; jest rachunek do omówienia.",
    ],
    gorev: {
      ad: ["Çınarın altındaki gömü", "The cache under the plane tree", "Schowek pod platanem"],
      soz: [
        "Adamların sırt yolunda Ferhan'ın gömüsünü buldu: çocuklarına ayırdığı para, yanında defter. Paranın bir kısmı Alime Yuvan'ın kasasından 'vergi' diye alınmış.",
        "Your men have found Ferhan's cache on the ridge road: the money he set aside for his children, and the ledger beside it. Part of the money was taken from Alime Yuvan's strongbox as 'tax'.",
        "Twoi ludzie znaleźli przy drodze na grzbiecie schowek Ferhana: pieniądze odłożone dla dzieci, a obok księgę. Część pieniędzy zabrano z kasy Alime Yuvan jako „podatek”.",
      ],
      a: {
        ad: ["Deftere imza at, gömüyü bırak", "Sign the ledger, leave the cache", "Podpisz księgę, schowek zostaw"],
        sonuc: [
          "Deftere imzanı attın, gömüyü kapattın. Ferhan sana makbuz kesti: 'Dokunulmamıştır.' Alime, parasının yerini bildiğini biliyor.",
          "You signed the ledger and closed the cache. Ferhan wrote you a receipt: 'Left untouched.' Alime knows that you know where her money is.",
          "Podpisałeś się w księdze i zasypałeś schowek. Ferhan wystawił ci pokwitowanie: „Nie tknięto”. Alime wie, że wiesz, gdzie są jej pieniądze.",
        ],
        etki: { itibar: 5 },
        gonul: { ferhan: 20, alime: -10 },
      },
      b: {
        ad: ["Gömüyü al", "Take the cache", "Zabierz schowek"],
        sonuc: [
          "Gömüyü aldın; Alime'nin payını kapısına bıraktın, gerisi kasanda. Ferhan defterde adının karşısına bir rakam yazdı.",
          "You took the cache; you left Alime's share at her door, the rest is in your till. Ferhan wrote a figure beside your name in the ledger.",
          "Zabrałeś schowek; część Alime zostawiłeś pod jej drzwiami, reszta jest w twojej kasie. Ferhan zapisał w księdze liczbę obok twojego imienia.",
        ],
        etki: { cash: 11000, isi: 5 },
        gonul: { ferhan: -25, alime: 10 },
      },
      red: {
        ad: ["Toprağı kapattır, karışma", "Have it covered up, keep out", "Każ zasypać i się nie mieszaj"],
        sonuc: [
          "Toprağı kapattırdın, deftere dokunmadın. Ferhan imzasız iyiliğe nasıl makbuz kesileceğini düşünüyor.",
          "You had the earth put back and did not touch the ledger. Ferhan is wondering how to write a receipt for a kindness with no signature.",
          "Kazałeś zasypać ziemię i nie tknąłeś księgi. Ferhan zastanawia się, jak wystawić pokwitowanie za dobro bez podpisu.",
        ],
        etki: {},
        gonul: { ferhan: -3 },
      },
    },
  },
  {
    id: "alime",
    ad: "Alime Yuvan",
    rol: ["Emanetçi, tefeci", "Pawnbroker and moneylender", "Właścicielka lombardu, lichwiarka"],
    yer: ["Dördüncü kat, zincirli kapı", "Fourth floor, the door on the chain", "Czwarte piętro, drzwi na łańcuchu"],
    saat: [10, 17],
    tanisma: ["Ne getirdin? Işığa tut. Gümüş değil bu.", "What have you brought? Hold it to the light. That isn't silver.", "Co przyniosłeś? Pokaż pod światło. To nie srebro."],
    basamak: [
      [
        ["Zinciri açmam. Aralıktan konuş.", "I don't take the chain off. Talk through the gap.", "Łańcucha nie zdejmę. Mów przez szparę."],
        ["Yüzde on. Aylık. Pazarlık edeceksen merdiven aşağıda.", "Ten per cent. A month. If you mean to haggle, the stairs are that way.", "Dziesięć procent. Miesięcznie. Chcesz się targować, schody są tam."],
      ],
      [
        ["Seni adım sesinden tanıyorum. Borçlu adam basamakları sayar.", "I know you by your step. A man in debt counts the stairs.", "Poznaję cię po krokach. Dłużnik liczy stopnie."],
        ["Anahtarlarım on dokuz tane. On dokuzu da yerinde. Her akşam sayarım.", "I have nineteen keys. All nineteen are in place. I count them every evening.", "Mam dziewiętnaście kluczy. Wszystkie na miejscu. Liczę je co wieczór."],
        ["Rehin dediğin sabırdır. Ben beklerim; saat işler.", "A pledge is patience. I wait; the clock runs.", "Zastaw to cierpliwość. Ja czekam; zegar chodzi."],
      ],
      [
        ["Zinciri açtım. Alışma.", "I've taken the chain off. Don't get used to it.", "Zdjęłam łańcuch. Nie przyzwyczajaj się."],
        ["Çay yok. Çay ikram eden tefeci faizi düşürür; ben düşürmem.", "No tea. A moneylender who offers tea lowers her interest; I don't.", "Herbaty nie ma. Lichwiarka, która częstuje herbatą, obniża procent; ja nie obniżam."],
        ["Bu evde en çok saat var. Hiçbiri benim değil; hepsi benim.", "What this flat has most of is watches. None of them is mine; all of them are.", "W tym mieszkaniu najwięcej jest zegarków. Żaden nie jest mój; wszystkie są moje."],
      ],
      [
        ["Gece zil çalarsa açmam. Gündüz çalan borçludur; gece çalan başka şeydir.", "If the bell rings at night, I don't open. By day it's a debtor; by night it's something else.", "Jeśli dzwonek zadzwoni w nocy, nie otwieram. W dzień dzwoni dłużnik; w nocy coś innego."],
        ["Kız kardeşim Leylüfer bana iyi bakar. Ben ona iyi bakmam. Hesap böyle.", "My sister Leylüfer is good to me. I am not good to her. That is how the account stands.", "Moja siostra Leylüfer jest dla mnie dobra. Ja dla niej nie. Tak stoi rachunek."],
        ["Sana faizi yüzde dokuza indirdim. Kimseye söyleme; söylersen on bir.", "For you I've lowered it to nine per cent. Tell nobody; tell, and it's eleven.", "Tobie obniżyłam do dziewięciu procent. Nikomu nie mów; powiesz, będzie jedenaście."],
      ],
      [
        ["Sana bir anahtar ayırdım. Hangi kapıyı açtığını söylemem; zamanı gelince anlarsın.", "I've set one key aside for you. I won't say which door it opens; you'll know when the time comes.", "Odłożyłam dla ciebie jeden klucz. Nie powiem, które drzwi otwiera; zrozumiesz w swoim czasie."],
        ["Bugün zinciri sen gelmeden açtım. Yaşlanıyorum demek.", "Today I took the chain off before you came. I must be getting old.", "Dziś zdjęłam łańcuch, zanim przyszedłeś. Widać się starzeję."],
      ],
    ],
    sir: [
      "Beni kimse sevmez. Ama herkes bilir saat kaçta evdeyim. Her şeyimi bir manastıra bıraktım; kardeşim bilmiyor.",
      "Nobody loves me. But everyone knows what time I'm at home. I've left everything I have to a monastery; my sister doesn't know.",
      "Nikt mnie nie kocha. Ale każdy wie, o której jestem w domu. Wszystko zapisałam klasztorowi; siostra nie wie.",
    ],
    kizgin: [
      ["Süre doldu yavrum. Saat de benim, zaman da.", "Time's up, dear. The watch is mine, and so is the time.", "Termin minął, dziecko. Zegarek jest mój i czas też."],
      ["Zinciri taktım. Senin için iki tur.", "The chain is back on. For you, wound twice.", "Założyłam łańcuch. Dla ciebie na dwa razy."],
    ],
    hatir: {
      a: ["Paran tamdı. İki kere saydım; üçüncüye gerek kalmadı. Bu, iltifattır.", "Your money was all there. I counted twice; a third time wasn't needed. That is a compliment.", "Pieniądze się zgadzały. Liczyłam dwa razy; trzeci nie był potrzebny. To komplement."],
      b: ["Kasamda bir makbuz var. Üstünde senin kokun da var.", "There's a receipt in my strongbox. It has your smell on it too.", "W mojej kasie leży pokwitowanie. Czuć na nim także ciebie."],
      red: ["Saati almadın. Akıllısın. Akıllı adam borçlunun annesine acımaz.", "You didn't take the watch. Clever. A clever man doesn't pity a debtor's mother.", "Nie wziąłeś zegarka. Mądrze. Mądry człowiek nie lituje się nad matką dłużnika."],
    },
    dedikodu: [
      {
        kim: "ferhan",
        a: ["Paramın yerini biliyorsun, getirmedin. Bir deftere imza atmışsın. Ben de bir deftere yazdım.", "You know where my money is and didn't bring it. You signed a ledger. I've written in a ledger too.", "Wiesz, gdzie są moje pieniądze, i ich nie przyniosłeś. Podpisałeś się w księdze. Ja też coś zapisałam w księdze."],
        b: ["Payımı kapıma bırakmışsın. Saydım. Eksik değil. Şaşırdım.", "You left my share at my door. I counted it. Nothing missing. I was surprised.", "Zostawiłeś moją część pod drzwiami. Przeliczyłam. Nic nie brakuje. Zdziwiłam się."],
      },
      {
        kim: "cino",
        a: ["Kuklacı rehinimi kaçırdı, sen de göz yumdun. Kâğıdı saklıyorum. Kâğıt bekler.", "The puppeteer made off with my pledge and you looked the other way. I'm keeping the ticket. Paper waits.", "Lalkarz zabrał mój zastaw, a ty przymknąłeś oko. Kwit zachowuję. Papier poczeka."],
        b: ["Sandığı getirmiştin. Payını tam saydım, biliyorsun. Kuklaları sattım; tek gözlüsü hariç.", "You brought me the chest. I counted out your share in full, you know that. I sold the puppets; all but the one-eyed one.", "Przyniosłeś mi skrzynię. Twoją dolę odliczyłam co do grosza, wiesz o tym. Kukiełki sprzedałam; oprócz tej jednookiej."],
      },
    ],
    ara: [
      "Gündüz evdeyim. Dördüncü kat. Zili bir kere çal; iki kere çalana açmam.",
      "By day I'm at home. Fourth floor. Ring once; I don't open to anyone who rings twice.",
      "W dzień jestem w domu. Czwarte piętro. Zadzwoń raz; kto dzwoni dwa razy, temu nie otwieram.",
    ],
    gorev: {
      ad: ["Rehindeki saat", "The pawned watch", "Zegarek w zastawie"],
      soz: [
        "Tuğrul'un annesinin altın saati Alime'de rehin; süresi dün doldu. Alime parasını faiziyle istiyor. Ferhan Pala 'faiz zulümdür' diyor, kasaya makbuz bırakmayı öneriyor.",
        "The gold watch of Tuğrul's mother is pawned with Alime; the term ran out yesterday. Alime wants her money with interest. Ferhan Pala says 'interest is tyranny' and offers to leave a receipt in the strongbox.",
        "Złoty zegarek matki Tuğrula leży w zastawie u Alime; termin minął wczoraj. Alime chce pieniędzy z odsetkami. Ferhan Pala mówi „odsetki to tyrania” i proponuje zostawić w kasie pokwitowanie.",
      ],
      a: {
        ad: ["Faiziyle öde, saati al", "Pay with interest, take the watch", "Zapłać z odsetkami, weź zegarek"],
        sonuc: [
          "Faiziyle ödedin, saati annesine yolladın. Alime parayı iki kere saydı. Ferhan seni tefeci besleyenler sütununa yazdı.",
          "You paid with interest and sent the watch to his mother. Alime counted the money twice. Ferhan has entered you in the column of those who feed the moneylender.",
          "Zapłaciłeś z odsetkami i odesłałeś zegarek jego matce. Alime przeliczyła pieniądze dwa razy. Ferhan wpisał cię do rubryki tych, którzy karmią lichwiarkę.",
        ],
        bedel: 5000,
        etki: { cash: -5000, itibar: 3 },
        gonul: { alime: 15, tugrul: 8, ferhan: -8 },
      },
      b: {
        ad: ["Ferhan 'vergi' diye alsın", "Let Ferhan take it as 'tax'", "Niech Ferhan weźmie go jako „podatek”"],
        sonuc: [
          "Ferhan gündüz gözüyle girdi, saati aldı, kasaya makbuz bıraktı. Saat annesine döndü. Alime zinciri iki tur taktı; karakola da uğradı.",
          "Ferhan went in by daylight, took the watch and left a receipt in the strongbox. The watch is back with the mother. Alime wound the chain twice; she also called at the station.",
          "Ferhan wszedł w biały dzień, zabrał zegarek i zostawił w kasie pokwitowanie. Zegarek wrócił do matki. Alime założyła łańcuch na dwa razy; zajrzała też na komisariat.",
        ],
        etki: { isi: 6 },
        gonul: { ferhan: 15, tugrul: 8, alime: -18 },
      },
      red: {
        ad: ["Süre dolmuş; saat onun", "The term is up; the watch is hers", "Termin minął; zegarek jest jej"],
        sonuc: [
          "Karışmadın. Saat Alime'nin vitrinine çıktı. Tuğrul vitrinin önünde uzun durdu.",
          "You kept out of it. The watch went into Alime's display. Tuğrul stood in front of it for a long time.",
          "Nie wtrąciłeś się. Zegarek trafił na wystawę Alime. Tuğrul długo stał przed tą wystawą.",
        ],
        etki: {},
        gonul: { alime: 4, tugrul: -8 },
      },
    },
  },
];

export const BAGLANTI_MAP: Record<BaglantiId, Kisi> = Object.fromEntries(BAGLANTILAR.map((k) => [k.id, k])) as Record<
  BaglantiId,
  Kisi
>;

const YOLLAR: readonly Yol[] = ["a", "b", "red"];
const sinir = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));
const BOS: BaglantiKayit = { g: 0, an: [], gun: 0, n: 0, q: "", qg: 0, f: [], soz: "" };

/** Closeness a first talk of the day brings, and the most a day's talking can bring. */
export const KONUSMA_KAZANCI = 6;
/** Closeness at which a job is offered, and at which the secret is told. */
export const GOREV_ESIGI = 20;
export const SIR_ESIGI = 60;
/** No more than this many of these jobs lie open at once. */
export const ACIK_GOREV_SINIRI = 3;

/** Reads the saved records and throws away what does not belong: an older or a damaged save opens all the same. */
export function baglantiOku(raw: unknown): Record<string, BaglantiKayit> {
  const out: Record<string, BaglantiKayit> = {};
  if (!raw || typeof raw !== "object") return out;
  const sayi = (v: unknown, max: number) => (typeof v === "number" && Number.isFinite(v) ? sinir(v, 0, max) : 0);
  const dizi = (v: unknown, max: number) =>
    Array.isArray(v) ? v.filter((x): x is string => typeof x === "string" && x.length <= 40).slice(-max) : [];
  for (const k of BAGLANTILAR) {
    const r = (raw as Record<string, Partial<BaglantiKayit> | undefined>)[k.id];
    if (!r || typeof r !== "object") continue;
    const q = r.q === "acik" || r.q === "a" || r.q === "b" || r.q === "red" ? r.q : "";
    const soz = typeof r.soz === "string" && sozBul(k, r.soz) ? r.soz : "";
    out[k.id] = { g: sayi(r.g, 100), an: dizi(r.an, 5), gun: sayi(r.gun, 1e9), n: sayi(r.n, 1e9), q, qg: sayi(r.qg, 1e9), f: dizi(r.f, 12), soz };
  }
  return out;
}

export function baglantiKayit(player: Pick<Player, "baglanti">, id: BaglantiId): BaglantiKayit {
  return player.baglanti?.[id] ?? BOS;
}

/** 0 stranger, 1 acquaintance, 2 friend, 3 confidant, 4 companion. */
export function basamak(g: number): 0 | 1 | 2 | 3 | 4 {
  return g >= 80 ? 4 : g >= 60 ? 3 : g >= 40 ? 2 : g >= 20 ? 1 : 0;
}

export function ulasilir(k: Kisi, saat: number): boolean {
  const [bas, son] = k.saat;
  return bas <= son ? saat >= bas && saat < son : saat >= bas || saat < son;
}

export function acikGorevSayisi(player: Pick<Player, "baglanti">): number {
  return BAGLANTILAR.filter((k) => baglantiKayit(player, k.id).q === "acik").length;
}

function sozBul(k: Kisi, key: string): Uc | null {
  if (key === "t") return k.tanisma;
  if (key === "s") return k.sir;
  const [tur, x, y] = key.split(":");
  if (tur === "b") return k.basamak[Number(x) as 0]?.[Number(y)] ?? null;
  if (tur === "k") return k.kizgin[Number(x)] ?? null;
  if (tur === "h") return k.hatir[x as Yol] ?? null;
  if (tur === "d") {
    const d = k.dedikodu.find((e) => e.kim === x);
    return d && (y === "a" || y === "b") ? d[y] : null;
  }
  return null;
}

/** The sentence a key stands for; the meeting line when the key is unknown. */
export function soz(k: Kisi, key: string): Uc {
  return sozBul(k, key) ?? k.tanisma;
}

function yaz(player: Player, id: BaglantiId, kayit: BaglantiKayit): Player {
  return { ...player, baglanti: { ...(player.baglanti ?? {}), [id]: kayit } };
}
const hatirla = (an: readonly string[], sey: string) => [...an.filter((x) => x !== sey), sey].slice(-5);

/**
 * One talk. Returns the player after it, or null when the person cannot be reached now.
 * What is said, in this order: the meeting, anger that is owed, the job remembered a day later,
 * news of somebody else's job, the secret, and otherwise the next line of the step.
 */
export function konus(player: Player, id: BaglantiId): Player | null {
  const k = BAGLANTI_MAP[id];
  if (!k || !ulasilir(k, player.saat)) return null;
  const eski = baglantiKayit(player, id);
  const ilkBugun = eski.gun !== player.gun;
  let f = [...eski.f];
  let an = eski.an;
  let key: string;
  let kazanc = ilkBugun ? KONUSMA_KAZANCI : 0;
  const duyulan = k.dedikodu.find((d) => {
    const q = baglantiKayit(player, d.kim).q;
    return (q === "a" || q === "b") && !f.includes(`d:${d.kim}`);
  });
  if (eski.n === 0) {
    key = "t";
  } else if (f.includes("K")) {
    key = `k:${eski.n % k.kizgin.length}`;
    f = f.filter((x) => x !== "K");
    kazanc = ilkBugun ? 2 : 0;
  } else if ((eski.q === "a" || eski.q === "b" || eski.q === "red") && !f.includes("h") && player.gun > eski.qg) {
    key = `h:${eski.q}`;
    f.push("h");
    an = hatirla(an, `andi:${eski.q}`);
  } else if (duyulan) {
    key = `d:${duyulan.kim}:${baglantiKayit(player, duyulan.kim).q}`;
    f.push(`d:${duyulan.kim}`);
    an = hatirla(an, `duydu:${duyulan.kim}`);
  } else if (eski.g + kazanc >= SIR_ESIGI && !f.includes("s")) {
    key = "s";
    f.push("s");
    an = hatirla(an, "sir");
  } else {
    const adim = basamak(eski.g);
    key = `b:${adim}:${eski.n % k.basamak[adim].length}`;
  }
  const g = sinir(eski.g + kazanc, 0, 100);
  const q = eski.q === "" && g >= GOREV_ESIGI && acikGorevSayisi(player) < ACIK_GOREV_SINIRI ? "acik" : eski.q;
  const next = yaz(player, id, { ...eski, g, an, gun: player.gun, n: eski.n + 1, q, f, soz: key });
  return next.baglantiArayan === id ? { ...next, baglantiArayan: null } : next;
}

export function gorevEngeli(player: Player, id: BaglantiId, yol: Yol): "kapali" | "yok" | "para" | "takat" | null {
  const k = BAGLANTI_MAP[id];
  if (!k || !YOLLAR.includes(yol) || baglantiKayit(player, id).q !== "acik") return "kapali";
  // a job is settled face to face, at the person's own hour
  if (!ulasilir(k, player.saat)) return "yok";
  const t = k.gorev[yol];
  if ((t.bedel ?? 0) > player.cash) return "para";
  if ((t.takat ?? 0) > player.stamina) return "takat";
  return null;
}

/** Closes a job one of three ways. Null when it cannot be done; nothing is changed then. */
export function gorevYap(player: Player, id: BaglantiId, yol: Yol): { player: Player; sonuc: Uc; para: number } | null {
  if (gorevEngeli(player, id, yol)) return null;
  const k = BAGLANTI_MAP[id];
  const t = k.gorev[yol];
  let next: Player = {
    ...player,
    cash: Math.max(0, player.cash + (t.etki.cash ?? 0)),
    itibar: Math.max(0, player.itibar + (t.etki.itibar ?? 0)),
    isi: sinir(player.isi + (t.etki.isi ?? 0), 0, 100),
    stamina: Math.max(0, player.stamina - (t.takat ?? 0)),
  };
  const sahip = baglantiKayit(next, id);
  next = yaz(next, id, { ...sahip, q: yol, qg: player.gun, an: hatirla(sahip.an, `gorev:${yol}`) });
  for (const [kim, fark] of Object.entries(t.gonul) as [BaglantiId, number][]) {
    const r = baglantiKayit(next, kim);
    const kirildi = fark <= -8;
    next = yaz(next, kim, {
      ...r,
      g: sinir(r.g + fark, 0, 100),
      an: kim === id ? r.an : hatirla(r.an, `${fark > 0 ? "sevindi" : "kirildi"}:${id}`),
      f: kirildi && !r.f.includes("K") ? [...r.f, "K"] : r.f,
    });
  }
  return { player: next, sonuc: t.sonuc, para: t.etki.cash ?? 0 };
}

/**
 * At most one of them rings on a new day: somebody the boss has not met yet, or somebody whose
 * job has lain open since an earlier day (once). Null when nobody has a reason to ring.
 */
export function gunlukArama(player: Player): { player: Player; kim: Kisi | null } | null {
  const sira = BAGLANTILAR.map((_, i) => BAGLANTILAR[(i + player.gun) % BAGLANTILAR.length]);
  const kim =
    sira.find((k) => {
      const r = baglantiKayit(player, k.id);
      return r.q === "acik" && r.gun < player.gun && !r.f.includes("g");
    }) ?? sira.find((k) => baglantiKayit(player, k.id).n === 0 && !baglantiKayit(player, k.id).f.includes("a"));
  // yesterday's call is over, answered or not
  if (!kim) return player.baglantiArayan ? { player: { ...player, baglantiArayan: null }, kim: null } : null;
  const r = baglantiKayit(player, kim.id);
  const next = yaz(player, kim.id, { ...r, f: [...r.f, r.q === "acik" ? "g" : "a"] });
  return { player: { ...next, baglantiArayan: kim.id, baglantiGun: player.gun }, kim };
}

/** The ledger line of a call, as it is stored. */
export const aramaSatiri = (k: Kisi) => `${k.ad} aradı: ${k.ara[0]}`;

/** A stored ledger line of this file in English (1) or Polish (2); null when the line is not ours. */
export function baglantiGunluk(text: string, dil: 1 | 2): string | null {
  for (const k of BAGLANTILAR) {
    if (text === aramaSatiri(k)) return `${k.ad} ${dil === 1 ? "called" : "dzwoni"}: ${k.ara[dil]}`;
    for (const yol of YOLLAR) if (text === k.gorev[yol].sonuc[0]) return k.gorev[yol].sonuc[dil];
  }
  return null;
}
