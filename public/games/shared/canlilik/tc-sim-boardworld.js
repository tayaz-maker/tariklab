/* TC SIM: Boardworld — the city follows the game's own clock and weather:
 * night falls over the district map, rain streaks when the day is "Yağmurlu"
 * (and travel really is ten minutes slower), clouds cross the map on cloudy
 * days, gulls fly over the water on clear ones. Street lines follow the hour,
 * the weather, the city you are in and how hungry or tired you are. */
(function () {
  "use strict";
  const C = window.TarikCanlilik;
  if (!C) return;
  const MAP = ".geo-frame svg.geo-map";
  const dayOf = (text) => {
    const p = C.dateParts(text);
    return p ? Math.floor(Date.UTC(p.y, p.m - 1, p.d) / 86400000) : null;
  };
  const nightLevel = (h) =>
    h == null ? 0 : h >= 22 || h < 5 ? 1 : h >= 19 ? (h - 19) / 3 : h < 7 ? 1 - (h - 5) / 2 : 0;
  const seasonOf = (m) =>
    m === 12 || m <= 2 ? "winter" : m <= 5 ? "spring" : m <= 8 ? "summer" : "autumn";
  C.start({
    id: "tc-sim-boardworld",
    theme: "light",
    accent: "#2f6b57",
    bandBelow: [".obligation-rail", ".resource-bar", "header.topbar"],
    metrics: [
      { sel: ".resource-bar .cash-resource > strong", id: "cep" },
      { sel: ".resource-bar .cash-resource > button", id: "banka" },
      { sel: ".resource-bar .needs .meter > span" },
    ],
    ids: {
      saglik: /sağlık|health|zdrow/,
      enerji: /enerji|energ/,
      tokluk: /tokluk|fullness|syto/,
      stres: /stres|stress/,
    },
    downGoodIds: ["stres"],
    turn: {
      sel: "header.topbar .clock-block .eyebrow",
      parse: (text) => dayOf(text),
      maxStep: 2,
      kicker: { tr: "YENİ GÜN", en: "A NEW DAY", pl: "NOWY DZIEŃ" },
      label: (_value, ctx) =>
        (ctx && ctx.dateText) || { tr: "YENİ GÜN", en: "NEW DAY", pl: "NOWY DZIEŃ" },
      sub: (ctx) =>
        ctx.weather === "rain"
          ? {
              tr: "Yağmurlu bir gün; yollarda fazladan on dakika.",
              en: "A rainy day: ten extra minutes on every trip.",
              pl: "Deszczowy dzień: każda podróż o dziesięć minut dłuższa.",
            }
          : ctx.weather === "wind"
            ? {
                tr: "Rüzgâr var; vapur seferleri sallantılı.",
                en: "It’s windy; the ferries rock.",
                pl: "Wieje; promy się kołyszą.",
              }
            : ctx.weather === "cloud"
              ? {
                  tr: "Bulutlu bir gün; şehir gri ama ayakta.",
                  en: "A cloudy day; the city is grey but busy.",
                  pl: "Pochmurny dzień; miasto szare, ale ruchliwe.",
                }
              : {
                  tr: "Açık hava; şehir erkenden sokakta.",
                  en: "Clear skies; the city is out early.",
                  pl: "Bezchmurnie; miasto wcześnie wychodzi na ulice.",
                },
    },
    enter: [
      ".play-main .outcome-strip",
      ".play-main .overview-card",
      ".play-main .status-sheet",
      ".agenda li",
    ],
    flash: [".play-main .outcome-strip strong"],
    read(ctx, $) {
      const top = $.$("header.topbar .clock-block");
      const stamp = $.text(top && top.querySelector(".eyebrow"));
      const clock = $.text(top && top.querySelector("strong"));
      const p = C.dateParts(stamp);
      ctx.dateText = stamp
        .split("·")[0]
        .trim()
        .toLocaleUpperCase(ctx.lang === "en" ? "en" : ctx.lang === "pl" ? "pl" : "tr");
      ctx.season = p ? seasonOf(p.m) : "autumn";
      const hm = clock.match(/(\d{1,2}):(\d{2})/);
      ctx.gameHour = hm ? Number(hm[1]) + Number(hm[2]) / 60 : null;
      ctx.night = nightLevel(ctx.gameHour);
      const sky = $.text(top && top.querySelector("small")).toLocaleLowerCase("tr");
      ctx.weather = /yağmur|rain|deszcz/.test(sky)
        ? "rain"
        : /rüzg|wind|wiatr/.test(sky)
          ? "wind"
          : /bulut|cloud|pochmur/.test(sky)
            ? "cloud"
            : "clear";
      const place = $.text($.$(".resource-bar .location-chip strong")).toLocaleLowerCase("tr");
      ctx.city = /ankara/.test(place) ? "ankara" : /izmir|i̇zmir/.test(place) ? "izmir" : "istanbul";
      ctx.morning = ctx.gameHour != null && ctx.gameHour >= 6 && ctx.gameHour < 10;
      ctx.noon = ctx.gameHour != null && ctx.gameHour >= 11.5 && ctx.gameHour < 14;
      ctx.evening = ctx.gameHour != null && ctx.gameHour >= 17 && ctx.gameHour < 21;
      ctx.late = ctx.night > 0.6;
    },
    ambient: [
      {
        kind: "tint",
        region: MAP,
        inside: true,
        color: "rgba(16, 28, 66, 0.3)",
        level: (c) => c.night,
      },
      {
        kind: "cloud",
        region: MAP,
        inside: true,
        count: 3,
        opacity: 0.8,
        color: "rgba(40, 52, 60, 0.22)",
        when: (c) => c.weather === "cloud" || c.weather === "rain",
      },
      {
        kind: "birds",
        region: MAP,
        inside: true,
        every: [16, 36],
        when: (c) => c.weather !== "rain" && c.night < 0.3,
      },
      {
        kind: "firefly",
        region: MAP,
        inside: true,
        count: 12,
        opacity: 0.9,
        color: "rgba(255, 214, 120, 0.95)",
        when: (c) => c.late,
      },
      {
        kind: "rain",
        count: 34,
        opacity: 0.6,
        color: "rgba(70, 92, 112, 0.5)",
        when: (c) => c.weather === "rain",
      },
      {
        kind: "leaf",
        count: 9,
        opacity: 0.85,
        when: (c) => c.weather === "wind" || (c.season === "autumn" && c.weather !== "rain"),
      },
      {
        kind: "mote",
        count: 10,
        opacity: 0.6,
        color: "rgba(196, 150, 60, 0.6)",
        when: (c) => c.weather === "clear" && c.night < 0.3 && c.season !== "autumn",
      },
    ],
    pulse: {
      title: { tr: "ŞEHİRDE ŞU AN", en: "IN THE CITY", pl: "W MIEŚCIE" },
      icon: "🏙️",
      where: "bottom-left",
      quiet: ".dialog-inner, dialog[open]",
      first: 11,
      every: [26, 44],
      lines: [
        {
          icon: "🚌",
          when: (c) => c.morning,
          tr: "Sabah trafiği başladı; duraklar kalabalık.",
          en: "Morning rush has begun; the stops are crowded.",
          pl: "Zaczął się poranny szczyt; przystanki pełne ludzi.",
        },
        {
          icon: "🥯",
          when: (c) => c.morning,
          tr: "Simitçinin tezgâhı boşalmak üzere.",
          en: "The simit stand is almost sold out.",
          pl: "Stragan z simitami prawie pusty.",
        },
        {
          icon: "🍲",
          when: (c) => c.noon,
          tr: "Esnaf lokantasının önünde öğle kuyruğu.",
          en: "A lunch queue outside the tradesmen’s diner.",
          pl: "Kolejka na obiad przed barem dla rzemieślników.",
        },
        {
          icon: "🌆",
          when: (c) => c.evening,
          tr: "İş çıkışı; vitrinlerin ışıkları yanıyor.",
          en: "Work is out; shop windows light up.",
          pl: "Koniec pracy; zapalają się witryny.",
        },
        {
          icon: "🌙",
          when: (c) => c.late,
          tr: "Gece otobüsü boş geçti; sokak lambaları vızıldıyor.",
          en: "The night bus passed empty; street lamps hum.",
          pl: "Nocny autobus przejechał pusty; latarnie brzęczą.",
        },
        {
          icon: "🐈",
          when: (c) => c.late,
          tr: "Mahallenin kedileri çöp konteynerlerini nöbetle bekliyor.",
          en: "The neighbourhood cats take turns guarding the bins.",
          pl: "Osiedlowe koty na zmianę pilnują śmietników.",
        },
        {
          icon: "☔",
          when: (c) => c.weather === "rain",
          tr: "Yağmur yolları yavaşlattı; herkes saçak altında.",
          en: "The rain slowed the roads; everyone shelters under the eaves.",
          pl: "Deszcz spowolnił ruch; wszyscy chowają się pod daszkami.",
        },
        {
          icon: "💨",
          when: (c) => c.weather === "wind",
          tr: "Rüzgâr şemsiyeleri ters çevirdi.",
          en: "The wind turned umbrellas inside out.",
          pl: "Wiatr wywrócił parasole na drugą stronę.",
        },
        {
          icon: "⛴️",
          when: (c) => c.city === "istanbul" && !c.late,
          tr: "Vapur iskeleye yanaştı; martılar havalandı.",
          en: "The ferry docks; the gulls take off.",
          pl: "Prom przybija do przystani; mewy się zrywają.",
        },
        {
          icon: "🏛️",
          when: (c) => c.city === "ankara" && !c.late,
          tr: "Kızılay’da kalabalık; Sakarya Caddesi’nde masalar doldu.",
          en: "Crowds at Kızılay; the tables on Sakarya Street are full.",
          pl: "Tłumy na Kızılay; stoliki na ulicy Sakarya są pełne.",
        },
        {
          icon: "🌊",
          when: (c) => c.city === "izmir" && !c.late,
          tr: "Kordon’da imbat esiyor; banklar dolu.",
          en: "The sea breeze blows along the Kordon; the benches are full.",
          pl: "Na Kordonie wieje bryza; ławki są pełne.",
        },
        {
          icon: "🍞",
          when: (c) => c.m.tokluk != null && c.m.tokluk < 35,
          tr: "Fırından taze ekmek kokusu geliyor; miden guruldadı.",
          en: "Fresh bread smell from the bakery; your stomach growls.",
          pl: "Z piekarni pachnie świeży chleb; burczy ci w brzuchu.",
        },
        {
          icon: "😮‍💨",
          when: (c) => c.m.enerji != null && c.m.enerji < 30,
          tr: "Gözlerin kapanıyor; bir çay iyi gelirdi.",
          en: "Your eyes are closing; a tea would help.",
          pl: "Kleją ci się oczy; herbata by pomogła.",
        },
        {
          icon: "😤",
          when: (c) => c.m.stres != null && c.m.stres > 60,
          tr: "Bir korna sesi bile sinirine dokunuyor.",
          en: "Even a car horn gets on your nerves.",
          pl: "Nawet klakson działa ci na nerwy.",
        },
        {
          icon: "💸",
          when: (c) => c.m.cep != null && c.m.cep < 300,
          tr: "Cebindeki bozukluklar şıngırdıyor; ay sonu uzun.",
          en: "Coins jingle in your pocket; the month end feels far.",
          pl: "W kieszeni brzęczą drobniaki; do końca miesiąca daleko.",
        },
        {
          icon: "📣",
          tr: "Seyyar satıcı megafonla domates bağırıyor.",
          en: "A street vendor shouts tomato prices through a megaphone.",
          pl: "Uliczny sprzedawca wykrzykuje ceny pomidorów przez megafon.",
        },
        {
          icon: "🧒",
          tr: "Okul servisi kornayla bir öğrenciyi bekliyor.",
          en: "A school bus honks, waiting for a pupil.",
          pl: "Szkolny bus trąbi, czekając na ucznia.",
        },
        {
          icon: "📦",
          tr: "Kurye motoru kaldırımdan geçti; kimse şaşırmadı.",
          en: "A courier scooter rode up the pavement; nobody was surprised.",
          pl: "Kurier na skuterze wjechał na chodnik; nikt się nie zdziwił.",
        },
      ],
    },
  });
})();
