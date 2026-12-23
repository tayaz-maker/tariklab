/* Apartman — the building keeps living between decisions: voices from the lit
 * windows, a card now and then about the stairs, the bins and the car park. The
 * game draws its own sky and weather in 3D, so nothing is rained on twice here.
 * Lines only appear when the week agrees with them. */
(function () {
  "use strict";
  const C = window.TarikCanlilik;
  if (!C) return;
  C.start({
    id: "apartman",
    theme: "dark",
    coins: ["kasa"],
    vital: ["guven", "bina"],
    // Figures answer only while the desk is in front; the vote and the Sunday
    // paper tell their own numbers.
    metrics: [{ sel: ".apt:not([inert]) .gosterge:not(.secim)", label: "small", value: "b" }],
    ids: {
      kasa: /^(kasa|cash)/,
      bina: /^(bina|building|budynek)/,
      guven: /^(güven|trust|zaufanie)/,
    },
    // The week is needed for context only: the newspaper is the turn band here.
    turn: { sel: ".apt[data-hafta]", attr: "data-hafta", maxStep: 0.5 },
    read(ctx, $) {
      const d = ($.$(".apt[data-hafta]") || {}).dataset || {};
      ctx.weather = d.hava || "acik";
      ctx.wet = ctx.weather === "yagmur" || ctx.weather === "firtina";
      ctx.open = Number(d.acik) || 0;
      ctx.debt = Number(d.borclu) || 0;
      ctx.names = (d.adlar || "").split(",").filter(Boolean);
    },
    bubbles: {
      first: 11,
      every: [16, 30],
      from: [{ sel: ".estate-map:not(.is-demo) .estate-pencere", tag: "window" }],
      lines: [
        {
          tag: "window",
          tr: "Asansör yine mi bozuk?",
          en: "Is the lift broken again?",
          pl: "Winda znowu zepsuta?",
        },
        {
          tag: "window",
          tr: "Merdiven ışığına kim dokundu?",
          en: "Who touched the stair light?",
          pl: "Kto ruszał światło na klatce?",
        },
        {
          tag: "window",
          tr: "Kim çalıyor bu saatte zili?",
          en: "Who's ringing the bell at this hour?",
          pl: "Kto dzwoni o tej porze?",
        },
        {
          tag: "window",
          tr: "Kısın şu televizyonu!",
          en: "Turn that TV down!",
          pl: "Ściszcie ten telewizor!",
        },
        {
          tag: "window",
          tr: "Çocuklar, eve girin artık!",
          en: "Kids, come inside now!",
          pl: "Dzieci, do domu!",
        },
        {
          tag: "window",
          tr: "Top değil o, saksıydı!",
          en: "That wasn't a ball, that was my plant pot!",
          pl: "To nie piłka, to była moja doniczka!",
        },
        {
          tag: "window",
          tr: "Ekmek almaya giden var mı?",
          en: "Is anyone going for bread?",
          pl: "Idzie ktoś po chleb?",
        },
        {
          tag: "window",
          tr: "Otoparka yine yabancı araba girmiş!",
          en: "There's a stranger's car in the car park again!",
          pl: "Na parkingu znowu stoi obce auto!",
        },
        {
          tag: "window",
          tr: "Toplantıda söyleyecektim, unuttum!",
          en: "I had something to say at the meeting. I forgot!",
          pl: "Miało to paść na zebraniu, ale wyleciało z głowy!",
        },
        {
          tag: "window",
          when: (c) => c.m.guven != null && c.m.guven < 40,
          tr: "İmzalar nerede toplanıyordu?",
          en: "Where do we sign, again?",
          pl: "Gdzie to się podpisuje?",
        },
        {
          tag: "window",
          when: (c) => c.m.guven >= 70,
          tr: "Yönetici, eline sağlık!",
          en: "Well done, manager!",
          pl: "Brawo dla zarządu!",
        },
        {
          tag: "window",
          when: (c) => c.m.bina != null && c.m.bina < 50,
          tr: "Bodrum yine kokuyor, haberiniz olsun!",
          en: "The basement smells again, just so you know!",
          pl: "W piwnicy znowu śmierdzi, uprzedzam!",
        },
        {
          tag: "window",
          when: (c) => c.wet,
          tr: "Yağmur başladı, çamaşırları toplayın!",
          en: "It's raining, bring the washing in!",
          pl: "Pada, zbierzcie pranie!",
        },
        {
          tag: "window",
          when: (c) => c.weather === "firtina",
          tr: "Sizde de elektrik gitti mi?",
          en: "Did your power go too?",
          pl: "U was też nie ma prądu?",
        },
        {
          tag: "window",
          when: (c) => c.weather === "kar",
          tr: "Kar topunu cama atan kimdi?",
          en: "Who threw that snowball at my window?",
          pl: "Kto rzucił śnieżką w moje okno?",
        },
        {
          tag: "window",
          when: (c) => c.weather === "sicak",
          tr: "Karpuz kestik, gelen gelsin!",
          en: "We've cut a watermelon, come and get it!",
          pl: "Kroimy arbuza, zapraszamy!",
        },
      ],
    },
    pulse: {
      title: { tr: "APARTMANDA ŞU AN", en: "IN THE BUILDING", pl: "W BUDYNKU" },
      icon: "🏢",
      above: [".estate-toolbar"],
      // On a phone the card stays over the picture, never beside the decisions.
      area: ".sahne",
      quiet: ".perde, .turda, .kapaniyor, .estate-map-open, .giris-ekrani, .karne-sayfasi",
      first: 16,
      every: [34, 62],
      lines: [
        {
          icon: "🧹",
          tr: "Merdiven silinmiş. İlk ayak izi Barış'ın, 44 numara.",
          en: "The stairs have just been mopped. First footprint: Barış, size 44.",
          pl: "Schody świeżo umyte. Pierwszy ślad: Barış, rozmiar 44.",
        },
        {
          icon: "🔔",
          tr: "Biri yine üçüncü katın ziline basıp kaçtı. Yaş tahmini: 9 ya da 62.",
          en: "Someone rang the third-floor bell and ran. Estimated age: 9 or 62.",
          pl: "Ktoś znowu zadzwonił na trzecim piętrze i uciekł. Szacowany wiek: 9 albo 62.",
        },
        {
          icon: "📦",
          tr: "Kurye paketi kapıya bıraktı. Hangi kapıya, onu yazmadı.",
          en: "The courier left the parcel at the door. He didn't say which door.",
          pl: "Kurier zostawił paczkę pod drzwiami. Nie napisał, pod którymi.",
        },
        {
          icon: "🐈",
          tr: "Avluda dört kedi, bir kap mama. Görüşmeler sürüyor.",
          en: "Four cats and one bowl in the courtyard. Talks continue.",
          pl: "Na podwórku cztery koty i jedna miska. Rozmowy trwają.",
        },
        {
          icon: "🔨",
          tr: "Dördüncü kattan matkap sesi. Saat 21.58.",
          en: "A drill on the fourth floor. It's 21:58.",
          pl: "Wiertarka na czwartym piętrze. Jest 21:58.",
        },
        {
          icon: "🚗",
          tr: "Otoparkta dörtlüleri yanan bir araba. İçinde kimse yok, radyosu açık.",
          en: "A car in the car park with its hazards on. Nobody inside, the radio playing.",
          pl: "Na parkingu auto na awaryjnych. W środku nikogo, a radio gra.",
        },
        {
          icon: "💬",
          tr: "Grupta 43 okunmamış mesaj. 40'ı günaydın.",
          en: "43 unread messages in the group. 40 of them say good morning.",
          pl: "W grupie 43 nieprzeczytane wiadomości. 40 to „dzień dobry”.",
        },
        {
          icon: "🌙",
          tr: "Ön cephede ışıklar sönüyor. Yedinci kat hâlâ uyanık, hep öyledir.",
          en: "The lights are going out. The seventh floor is still up; it always is.",
          pl: "Gasną światła. Siódme piętro jeszcze nie śpi, jak zawsze.",
        },
        {
          icon: "🚲",
          tr: "Girişte bir çocuk bisikleti. Zili çalışıyor, freni çalışmıyor.",
          en: "A child's bike in the hall. The bell works. The brakes don't.",
          pl: "W holu stoi dziecięcy rower. Dzwonek działa, hamulce nie.",
        },
        {
          icon: "🗑️",
          tr: "Çöp odasının kapısı açık. Koku merdivende, şikâyet yolda.",
          en: "The bin room door is open. The smell is on the stairs, the complaint is on its way.",
          pl: "Drzwi śmietnika otwarte. Zapach już na schodach, skarga w drodze.",
        },
        {
          icon: "🪴",
          name: true,
          tr: "{name} balkonda çiçek suluyor. Alt kat şemsiye açtı.",
          en: "{name} is watering the balcony flowers. Downstairs has opened an umbrella.",
          pl: "{name} podlewa kwiaty na balkonie. Piętro niżej otwarto parasol.",
        },
        {
          icon: "🗣️",
          name: true,
          tr: "{name} merdivende seni anlatıyor. İyi mi kötü mü, duyulmuyor.",
          en: "{name} is talking about you on the stairs. Good or bad, you can't quite hear.",
          pl: "{name} mówi o tobie na schodach. Dobrze czy źle, nie słychać.",
        },
        {
          icon: "📮",
          name: true,
          tr: "{name} posta kutusuna üçüncü kez baktı.",
          en: "{name} has checked the mailbox for the third time.",
          pl: "{name} trzeci raz zagląda do skrzynki.",
        },
        {
          icon: "💸",
          when: (c) => c.m.kasa != null && c.m.kasa < 40000,
          tr: "Kasayı sallayınca ses geliyor. Doluyken gelmezdi.",
          en: "The cash box rattles when you shake it. A full one wouldn't.",
          pl: "Kasa grzechocze, gdy nią potrząsnąć. Pełna by nie grzechotała.",
        },
        {
          icon: "📒",
          when: (c) => c.debt >= 3,
          tr: "Borçlu listesinin önü kalabalık. Herkes kendi adını arıyor.",
          en: "There's a crowd at the debtors' list. Everyone is looking for their own name.",
          pl: "Tłumek przed listą dłużników. Każdy szuka swojego nazwiska.",
        },
        {
          icon: "🧱",
          when: (c) => c.m.bina != null && c.m.bina < 55,
          tr: "Bodrumdan rutubet kokusu geliyor. Turşular halinden memnun.",
          en: "A damp smell from the basement. The pickles are happy.",
          pl: "Z piwnicy czuć wilgoć. Ogórkom to pasuje.",
        },
        {
          icon: "💡",
          when: (c) => c.m.bina != null && c.m.bina < 45,
          tr: "Merdiven otomatiği üç saniyede sönüyor. Rekor, ikinci kat.",
          en: "The stair light goes out after three seconds. The record is the second floor.",
          pl: "Światło na klatce gaśnie po trzech sekundach. Rekord: drugie piętro.",
        },
        {
          icon: "😠",
          when: (c) => c.m.guven != null && c.m.guven < 40,
          tr: "Merdivende bir kalem, bir kâğıt, bir de fısıltı dolaşıyor.",
          en: "A pen, a sheet of paper and a whisper are going up the stairs.",
          pl: "Po schodach krąży długopis, kartka i szept.",
        },
        {
          icon: "🤝",
          when: (c) => c.m.guven != null && c.m.guven >= 70,
          tr: "Kapına bir tabak börek bırakılmış. Tabağı geri isteyecekler.",
          en: "Someone left a plate of pastry at your door. They'll want the plate back.",
          pl: "Ktoś zostawił ci pod drzwiami talerz ciasta. Talerz trzeba oddać.",
        },
        {
          icon: "🌧️",
          when: (c) => c.wet,
          tr: "Yağmur başladı. Yedinci katta iki kova, bir leğen görevde.",
          en: "Rain. Two buckets and a basin are on duty on the seventh floor.",
          pl: "Pada. Na siódmym piętrze dyżur mają dwa wiadra i miska.",
        },
        {
          icon: "👟",
          when: (c) => c.wet,
          tr: "Giriş holü göl oldu. Biri “dikkat” yazmış, kâğıt da ıslak.",
          en: "The hall is a lake. Someone put up a “careful” sign. The sign is wet too.",
          pl: "W holu jezioro. Ktoś napisał „uwaga”. Kartka też mokra.",
        },
        {
          icon: "⛈️",
          when: (c) => c.weather === "firtina",
          tr: "Gök gürledi. Üç araba alarmı aynı anda cevap verdi.",
          en: "Thunder. Three car alarms answered at once.",
          pl: "Zagrzmiało. Odpowiedziały trzy autoalarmy naraz.",
        },
        {
          icon: "❄️",
          when: (c) => c.weather === "kar",
          tr: "Kar tuttu. Avludaki kardan adamın kravatı Kemal Bey'in.",
          en: "The snow is settling. The snowman in the courtyard is wearing Kemal's tie.",
          pl: "Śnieg leży. Bałwan na podwórku ma krawat Kemala.",
        },
        {
          icon: "☀️",
          when: (c) => c.weather === "sicak",
          tr: "Bütün klimalar aynı balkona damlıyor.",
          en: "Every air conditioner is dripping on the same balcony.",
          pl: "Wszystkie klimatyzatory kapią na ten sam balkon.",
        },
        {
          icon: "🌫️",
          when: (c) => c.weather === "sis",
          tr: "Sis indi. B bloğun yerinde durduğu sesinden belli.",
          en: "Fog. You can tell Block B is still there by the noise.",
          pl: "Mgła. Że blok B stoi, słychać po hałasie.",
        },
        {
          icon: "✅",
          when: (c) => c.open === 0,
          tr: "Pano boş. Raptiyeler ne yapacağını bilmiyor.",
          en: "The board is empty. The pins don't know what to do with themselves.",
          pl: "Tablica pusta. Pinezki nie wiedzą, co ze sobą zrobić.",
        },
        {
          icon: "📋",
          when: (c) => c.open >= 3,
          tr: "Kapının altından bir dilekçe itildi. İmza okunmuyor, kızgınlık okunuyor.",
          en: "A petition slid under the door. The signature is illegible. The anger isn't.",
          pl: "Pod drzwi wsunięto pismo. Podpis nieczytelny, złość jak najbardziej.",
        },
      ],
    },
  });
})();
