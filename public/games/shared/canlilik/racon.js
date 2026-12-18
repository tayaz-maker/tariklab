/* Racon Manager — the block keeps talking while you count days. Cigarette smoke
 * at the edges, a buzzing sign over the café, rain on some days, headlights
 * through the window; street talk follows your cash, file, fear and name. */
(function () {
  "use strict";
  const C = window.TarikCanlilik;
  if (!C) return;
  C.start({
    id: "racon",
    theme: "dark",
    coins: ["kasa"],
    vital: ["racon", "saygi"],
    danger: (c) =>
      Math.max(
        c.m.dosya != null && c.m.dosya >= 75
          ? 0.85
          : c.m.dosya != null && c.m.dosya >= 55
            ? 0.4
            : 0,
        c.m.racon != null && c.m.racon < 30 ? 0.6 : 0,
        c.m.kasa != null && c.m.kasa < 500 ? 0.4 : 0,
      ),
    thrive: (c) => (c.m.saygi >= 50 || c.m.nam >= 25 ? 0.6 : 0),
    scenes: [
      {
        host: "#stage > .card:first-child",
        speakZone: [0.55, 0.96],
        type: "street",
        minWidth: 600,
        mask: "linear-gradient(to right, rgba(0,0,0,0.2) 0%, rgba(0,0,0,0.45) 35%, #000 70%)",
        state: (c) => ({ wet: c.wet, heat: c.m.dosya || 0, night: true, neon: "#ff5a4f" }),
      },
    ],
    bubbles: {
      first: 9,
      every: [12, 22],
      from: [{ scene: "street", tag: "scene" }],
      lines: [
        {
          tr: "Abi bir sigara var mı?",
          en: "Got a cigarette, brother?",
          pl: "Masz papierosa, bracie?",
        },
        {
          tr: "Kahvede bugün masa yok, kalabalık.",
          en: "No free tables at the café today, it's packed.",
          pl: "W kawiarni dziś ani jednego wolnego stolika.",
        },
        {
          tr: "Köşedeki çocuklar kimin adamı?",
          en: "Whose men are the kids on the corner?",
          pl: "Czyi są ci chłopcy na rogu?",
        },
        {
          tr: "Bu semtte iş bitmez, yeter ki iste.",
          en: "There's always work here, if you want it.",
          pl: "Tu zawsze jest robota, jeśli tylko chcesz.",
        },
        {
          tr: "Yarın Cuma, alacaklılar kapıya dayanır.",
          en: "It's Friday tomorrow; the creditors will be at the door.",
          pl: "Jutro piątek; wierzyciele staną pod drzwiami.",
        },
        {
          tr: "Çay ister misin? Demlik taze.",
          en: "Want some tea? The pot is fresh.",
          pl: "Herbaty? Świeżo zaparzona.",
        },
        {
          tr: "Motor sesini duydun mu? Bizimkiler değil.",
          en: "Hear that motorbike? Not one of ours.",
          pl: "Słyszałeś ten motor? To nie nasi.",
        },
        {
          when: (c) => c.m.dosya >= 40,
          tr: "Polis seni sordu, haberin olsun.",
          en: "The police asked about you, just so you know.",
          pl: "Policja o ciebie pytała, żebyś wiedział.",
        },
        {
          when: (c) => c.m.dosya >= 70,
          tr: "Ortalık sıcak, bu gece sokağa çıkma.",
          en: "Things are hot; don't go out tonight.",
          pl: "Gorąco się zrobiło; nie wychodź dziś wieczorem.",
        },
        {
          when: (c) => c.m.kasa > 30000,
          tr: "Paralar konuşuluyor, dikkat et.",
          en: "People are talking about your money; be careful.",
          pl: "Ludzie gadają o twoich pieniądzach; uważaj.",
        },
        {
          when: (c) => c.m.nam >= 25,
          tr: "Seni artık herkes tanıyor.",
          en: "Everyone knows you now.",
          pl: "Teraz wszyscy cię znają.",
        },
        {
          when: (c) => c.m.nam != null && c.m.nam <= 3,
          tr: "Sen kimsin? Daha önce görmedim.",
          en: "Who are you? Never seen you before.",
          pl: "A ty kto? Pierwszy raz cię widzę.",
        },
        {
          when: (c) => c.m.saygi >= 40,
          tr: "Saygılar abi, buyur geç.",
          en: "Respect, brother; after you.",
          pl: "Szacunek, bracie; proszę przodem.",
        },
        {
          when: (c) => c.m.racon != null && c.m.racon < 40,
          tr: "Raconun bozuldu, laf ediyorlar.",
          en: "Your racon is slipping; people are talking.",
          pl: "Twój racon słabnie; ludzie gadają.",
        },
        {
          when: (c) => c.wet,
          tr: "Islandık be abi, gir içeri.",
          en: "We're soaked, brother; come inside.",
          pl: "Przemokliśmy, bracie; wejdź do środka.",
        },
      ],
    },
    accent: "#d6b07a",
    bandBelow: ["header.top"],
    metrics: [{ sel: "#top-meta > span:nth-child(n+3)" }, { sel: "#side .barrow > .lbl" }],
    ids: {
      kasa: /^₺|₺\s?\d/,
      dosya: /dosya|dossier|file|teczk|akt/,
      korku: /korku|fear|strach/,
      saygi: /saygı|respect|szacun/,
      nam: /^(nam|renown|rozgłos|name|imię|reputa|sław)/,
      racon: /^racon/,
    },
    downGoodIds: ["dosya"],
    turn: {
      sel: "#top-meta > span:nth-child(2)",
      re: /(\d+)/,
      kicker: {
        tr: "MAHALLEDE YENİ HAFTA",
        en: "A NEW WEEK ON THE BLOCK",
        pl: "NOWY TYDZIEŃ W DZIELNICY",
      },
      label: { tr: "{n}. HAFTA", en: "WEEK {n}", pl: "TYDZIEŃ {n}" },
      sub: (ctx) =>
        ctx.m.dosya >= 40
          ? {
              tr: "Karakoldaki dosya kabarıyor; adımlarına dikkat.",
              en: "The file at the station is growing; watch your step.",
              pl: "Teczka na komisariacie rośnie; uważaj na każdy krok.",
            }
          : {
              tr: "Kahve aynı kahve; masalar yeniden dağıtılıyor.",
              en: "Same café, but the tables are being dealt again.",
              pl: "Ta sama kawiarnia, ale stoliki rozdaje się od nowa.",
            },
    },
    enter: ["#stage > .card", "#stage .row", "#stage .split > *", "#side .card"],
    flash: ["#stage > .card:first-child", "#feedback"],
    breathe: [{ sel: "#btn-ilerlet", when: (ctx) => ctx.turn != null && ctx.unread === 0 }],
    read(ctx, $) {
      const stamp = $.text($.$("#top-meta > span:nth-child(2)"));
      const week = ctx.turn || 0;
      const day = Math.max(
        0,
        [
          "PZT",
          "SAL",
          "ÇAR",
          "PER",
          "CUM",
          "CMT",
          "PAZ",
          "MON",
          "TUE",
          "WED",
          "THU",
          "FRI",
          "SAT",
          "SUN",
          "PON",
          "WTO",
          "ŚRO",
          "CZW",
          "PIĄ",
          "SOB",
          "NIE",
        ].findIndex((d) => stamp.toUpperCase().includes(d)) % 7,
      );
      ctx.wet = week > 0 && C.seeded(week * 7 + day) < 0.3;
      ctx.unread = $.$$("#stage .row .unread").length;
    },
    ambient: [
      { kind: "smoke", count: 6, opacity: 0.85, color: "rgba(205, 198, 186, 0.16)" },
      { kind: "neon", opacity: 0.9, color: "rgba(255, 92, 72, 0.12)" },
      { kind: "sweep", every: [34, 72], color: "rgba(255, 228, 176, 0.08)" },
      { kind: "rain", count: 34, opacity: 0.55, when: (c) => c.wet },
      { kind: "vignette", opacity: 0.9, color: "rgba(0, 0, 0, 0.32)" },
    ],
    pulse: {
      title: { tr: "MAHALLEDEN", en: "FROM THE BLOCK", pl: "Z DZIELNICY" },
      icon: "🚬",
      where: "bottom-right",
      offset: () => (window.innerWidth > 900 ? { right: 260 } : null),
      quiet: "#menu.open, .menu-layer.open",
      first: 5,
      every: [16, 30],
      lines: [
        {
          icon: "🚬",
          tr: "Kahvenin önünde iki adam fısıldaşıyor; biri sana baktı.",
          en: "Two men whisper outside the café; one of them glanced at you.",
          pl: "Dwóch mężczyzn szepcze przed kawiarnią; jeden spojrzał na ciebie.",
        },
        {
          icon: "🛵",
          tr: "Bir motor sokağın başında iki kez gaz verip uzaklaştı.",
          en: "A motorbike revved twice at the end of the street and left.",
          pl: "Motocykl dwa razy zawarczał na końcu ulicy i odjechał.",
        },
        {
          icon: "🎲",
          tr: "Arka odada tavla şakırtısı; masada senin adın geçiyor.",
          en: "Backgammon clatters in the back room; your name comes up.",
          pl: "Na zapleczu stukot tryktraka; pada twoje imię.",
        },
        {
          icon: "🚓",
          tr: "Ekip arabası yavaşça geçti; camdan biri not alıyor.",
          en: "A patrol car rolls by slowly; someone inside takes notes.",
          pl: "Radiowóz przejechał powoli; ktoś w środku robi notatki.",
        },
        {
          icon: "📞",
          tr: "Ankesörlü telefon çaldı; açan olmadı.",
          en: "The payphone rang; nobody picked up.",
          pl: "Zadzwonił automat telefoniczny; nikt nie odebrał.",
        },
        {
          icon: "🐕",
          tr: "Sokak köpekleri gece bekçisinin peşine takıldı.",
          en: "The street dogs follow the night watchman.",
          pl: "Bezpańskie psy idą za stróżem nocnym.",
        },
        {
          icon: "🍵",
          tr: "Çaycı çırak üç dükkân dolaştı; çayla birlikte haber de taşıdı.",
          en: "The tea boy made the rounds of three shops, carrying news with the tea.",
          pl: "Chłopak od herbaty obszedł trzy sklepy, roznosząc przy okazji plotki.",
        },
        {
          icon: "🧾",
          tr: "Bakkal veresiye defterini kapattı; mahallede para sıkışık.",
          en: "The grocer closed his tab book; money is tight on the block.",
          pl: "Sklepikarz zamknął zeszyt z długami; w dzielnicy krucho z pieniędzmi.",
        },
        {
          icon: "💰",
          when: (c) => c.m.kasa != null && c.m.kasa < 3000,
          tr: "Cebin hafifledi; borç verdiklerinin bakışı değişti.",
          en: "Your pockets are light; the people you lent to look at you differently.",
          pl: "Kieszenie lekkie; dłużnicy patrzą na ciebie inaczej.",
        },
        {
          icon: "💼",
          when: (c) => c.m.kasa != null && c.m.kasa > 30000,
          tr: "Kasandaki para mahallede duyuldu; yeni yüzler selam veriyor.",
          en: "Word of your cash got around; new faces say hello.",
          pl: "Rozeszło się, ile masz w kasie; nowe twarze mówią „dzień dobry”.",
        },
        {
          icon: "📁",
          when: (c) => c.m.dosya != null && c.m.dosya >= 40,
          tr: "Köşede sivil bir araba; motoru çalışıyor.",
          en: "An unmarked car on the corner, engine running.",
          pl: "Nieoznakowany samochód na rogu, silnik pracuje.",
        },
        {
          icon: "🔦",
          when: (c) => c.m.dosya != null && c.m.dosya >= 75,
          tr: "Bu gece sokakta fazla ışık var; biri seni izliyor.",
          en: "Too much light on the street tonight; someone is watching you.",
          pl: "Dziś na ulicy za dużo światła; ktoś cię obserwuje.",
        },
        {
          icon: "😶",
          when: (c) => c.m.korku != null && c.m.korku >= 40,
          tr: "Esnaf seni görünce sesini alçaltıyor.",
          en: "Shopkeepers lower their voices when you pass.",
          pl: "Sklepikarze ściszają głos, gdy przechodzisz.",
        },
        {
          icon: "🪑",
          when: (c) => c.m.saygi != null && c.m.saygi >= 40,
          tr: "Kahvede sana sandalye çekildi.",
          en: "At the café, someone pulls out a chair for you.",
          pl: "W kawiarni ktoś odsuwa ci krzesło.",
        },
        {
          icon: "❔",
          when: (c) => c.m.nam != null && c.m.nam <= 3,
          tr: "Adın henüz yok; herkes “kimin adamı?” diye soruyor.",
          en: "You have no name yet; everyone asks whose man you are.",
          pl: "Nie masz jeszcze imienia; wszyscy pytają, czyim jesteś człowiekiem.",
        },
        {
          icon: "🖊️",
          when: (c) => c.m.nam != null && c.m.nam >= 25,
          tr: "Çocuklar lakabını duvarlara yazıyor.",
          en: "Kids are writing your nickname on the walls.",
          pl: "Dzieciaki piszą twoją ksywę na murach.",
        },
        {
          icon: "⚖️",
          when: (c) => c.m.racon != null && c.m.racon < 40,
          tr: "Racon zayıfladı; eski dostlar selamı kesiyor.",
          en: "Your racon is slipping; old friends stop saying hello.",
          pl: "Twój racon słabnie; starzy kumple przestają się kłaniać.",
        },
        {
          icon: "🌧️",
          when: (c) => c.wet,
          tr: "Yağmur başladı; kahvenin tentesi altı kalabalık.",
          en: "It started raining; a crowd shelters under the café awning.",
          pl: "Zaczęło padać; pod markizą kawiarni tłok.",
        },
      ],
    },
  });
})();
