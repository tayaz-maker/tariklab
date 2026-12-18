/* Apartman — Daramcık Apartmanı at night. The building keeps living between
 * decisions: the caretaker, the group chat, the rain on the roof, the residents
 * named on the desk. Lines only appear when the HUD agrees with them. */
(function () {
  "use strict";
  const C = window.TarikCanlilik;
  if (!C) return;
  const weekWeather = (week) => {
    const roll = C.seeded(week * 7 + 3);
    return roll < 0.1 ? "storm" : roll < 0.32 ? "rain" : "clear";
  };
  C.start({
    id: "apartman",
    theme: "dark",
    bandBelow: [".apt-head", "header.topbar"],
    metrics: [{ sel: ".apt-head .apt-metrics .pill" }],
    ids: {
      kasa: /^(kasa|cash|gotówka)/,
      borc: /aidat borcu|arrears|zaległ/,
      gider: /gider|weekly cost|koszt/,
      bina: /^(bina|building|budynek)/,
      guven: /^(güven|confidence|zaufanie)/,
    },
    downGoodIds: ["borc", "gider"],
    turn: {
      sel: ".apt-head .eyebrow",
      re: /(\d+)/,
      kicker: { tr: "NÖBET DEVRİ", en: "THE WATCH TURNS", pl: "ZMIANA WARTY" },
      label: { tr: "{n}. HAFTA", en: "WEEK {n}", pl: "TYDZIEŃ {n}" },
      sub: (ctx) =>
        ctx.weather === "storm"
          ? {
              tr: "Gök gürlüyor; çatıya ve bodruma göz kulak ol.",
              en: "Thunder overhead; keep an eye on the roof and the basement.",
              pl: "Grzmi; miej oko na dach i piwnicę.",
            }
          : ctx.weather === "rain"
            ? {
                tr: "Yağmurlu bir hafta başlıyor.",
                en: "A rainy week begins.",
                pl: "Zaczyna się deszczowy tydzień.",
              }
            : {
                tr: "Bina uyanıyor; yeni hafta, yeni dosyalar.",
                en: "The building wakes; a new week, new files.",
                pl: "Budynek się budzi; nowy tydzień, nowe sprawy.",
              },
    },
    names: ".resident strong",
    enter: [
      ".issue",
      ".apt-event",
      ".vote-result",
      ".danger-warning",
      ".resident",
      ".meeting-paper",
      ".run-summary",
    ],
    flash: [".notice"],
    breathe: [{ sel: "#advance", when: (ctx) => ctx.turn != null && ctx.open === 0 }],
    read(ctx, $) {
      ctx.open = $.$$(".desk .issue").length;
      ctx.weather = ctx.turn != null ? weekWeather(ctx.turn) : "clear";
      ctx.wet = ctx.weather !== "clear";
    },
    ambient: [
      { kind: "star", count: 20, opacity: 0.8, when: (ctx) => !ctx.wet },
      {
        kind: "firefly",
        count: 6,
        opacity: 0.55,
        color: "rgba(255, 214, 140, 0.9)",
        when: (ctx) => !ctx.wet,
      },
      { kind: "sweep", every: [28, 60], color: "rgba(255, 232, 186, 0.1)" },
      { kind: "rain", count: 40, opacity: 0.6, when: (ctx) => ctx.wet },
      { kind: "lightning", every: [18, 40], when: (ctx) => ctx.weather === "storm" },
      { kind: "vignette", opacity: 0.8, color: "rgba(0, 0, 0, 0.28)" },
    ],
    pulse: {
      title: { tr: "APARTMANDA ŞU AN", en: "IN THE BUILDING", pl: "W BUDYNKU" },
      icon: "🏢",
      above: [".apt-footer-actions"],
      quiet: ".meeting-scene",
      first: 10,
      every: [26, 44],
      lines: [
        {
          icon: "🧹",
          tr: "Kapıcı merdivenleri siliyor; ıslak zeminde ayak izleri var.",
          en: "The caretaker is mopping the stairs; footprints on the wet floor.",
          pl: "Dozorca myje schody; na mokrej posadzce widać ślady butów.",
        },
        {
          icon: "🔔",
          tr: "Biri yine 3. katın zilini çalıp kaçtı.",
          en: "Someone rang the third-floor bell and ran off again.",
          pl: "Ktoś znowu zadzwonił na trzecie piętro i uciekł.",
        },
        {
          icon: "📦",
          tr: "Kargocu A blokta aradığı daireyi bulamıyor.",
          en: "The courier can’t find the flat he wants in Block A.",
          pl: "Kurier nie może znaleźć mieszkania w bloku A.",
        },
        {
          icon: "🐈",
          tr: "Avludaki kedilere biri mama bırakmış.",
          en: "Someone left food out for the courtyard cats.",
          pl: "Ktoś zostawił jedzenie dla kotów na podwórku.",
        },
        {
          icon: "🔨",
          tr: "Üst kattan matkap sesi geliyor; saat dokuzu geçti.",
          en: "A drill is going upstairs; it’s past nine.",
          pl: "Na górze ktoś wierci, a jest już po dziewiątej.",
        },
        {
          icon: "🚗",
          tr: "Otoparka yabancı bir araba girdi; kimse sahiplenmiyor.",
          en: "A strange car pulled into the car park; nobody claims it.",
          pl: "Na parking wjechał obcy samochód; nikt się do niego nie przyznaje.",
        },
        {
          icon: "💬",
          tr: "Apartman grubunda asansör tartışması yine alevlendi.",
          en: "The building group chat is arguing about the lift again.",
          pl: "Na czacie budynku znowu kłótnia o windę.",
        },
        {
          icon: "🌙",
          tr: "Ön cephede ışıklar birer birer sönüyor.",
          en: "Lights go out one by one on the front façade.",
          pl: "Na fasadzie gasną kolejne światła.",
        },
        {
          icon: "🚲",
          tr: "Bir çocuk bisikletini yine giriş holüne bıraktı.",
          en: "A kid left his bike in the entrance hall again.",
          pl: "Dziecko znowu zostawiło rower w holu.",
        },
        {
          icon: "🗑️",
          tr: "Çöp konteyneri taşmış; belediye aracı gecikti.",
          en: "The bin is overflowing; the council truck is late.",
          pl: "Kontener jest przepełniony; śmieciarka się spóźnia.",
        },
        {
          icon: "🪴",
          name: true,
          tr: "{name} balkondaki saksıları suluyor.",
          en: "{name} is watering the pots on the balcony.",
          pl: "{name} podlewa doniczki na balkonie.",
        },
        {
          icon: "🗣️",
          name: true,
          tr: "{name} kapı önünde bir komşuyla yönetimi konuşuyor.",
          en: "{name} is talking about the management with a neighbour at the door.",
          pl: "{name} rozmawia z sąsiadem o zarządzie przy drzwiach.",
        },
        {
          icon: "📮",
          name: true,
          tr: "{name} posta kutusunda yönetimden bir not arıyor.",
          en: "{name} checks the mailbox for a note from the management.",
          pl: "{name} szuka w skrzynce kartki od zarządu.",
        },
        {
          icon: "💸",
          when: (c) => c.m.kasa != null && c.m.kasa < 4000,
          tr: "Kasada para azaldı; aidat için kapı kapı dolaşan biri var.",
          en: "Cash is running low; someone is going door to door for dues.",
          pl: "W kasie mało pieniędzy; ktoś chodzi od drzwi do drzwi po opłaty.",
        },
        {
          icon: "📒",
          when: (c) => c.m.borc != null && c.m.borc > 3000,
          tr: "Aidat borcu listesi panoya asıldı; önünde küçük bir kalabalık var.",
          en: "The arrears list went up on the board; a small crowd is reading it.",
          pl: "Lista zaległości wisi na tablicy; zebrał się mały tłumek.",
        },
        {
          icon: "🧱",
          when: (c) => c.m.bina != null && c.m.bina < 55,
          tr: "Bodrumdan rutubet kokusu yükseliyor.",
          en: "A damp smell is rising from the basement.",
          pl: "Z piwnicy unosi się zapach wilgoci.",
        },
        {
          icon: "💡",
          when: (c) => c.m.bina != null && c.m.bina < 45,
          tr: "Merdiven otomatiği yine yanmıyor; herkes telefon ışığıyla çıkıyor.",
          en: "The stair light timer is dead again; everyone climbs by phone torch.",
          pl: "Automat na klatce znowu nie działa; wszyscy idą z latarką w telefonie.",
        },
        {
          icon: "😠",
          when: (c) => c.m.guven != null && c.m.guven < 40,
          tr: "Merdivende fısıltılar: “yönetim değişsin” diyenler çoğalıyor.",
          en: "Whispers on the stairs: more people want a new management.",
          pl: "Szepty na klatce: coraz więcej osób chce zmiany zarządu.",
        },
        {
          icon: "🤝",
          when: (c) => c.m.guven != null && c.m.guven >= 70,
          tr: "Sakinler girişte selamlaşıyor; masaya güven var.",
          en: "Residents greet each other at the door; they trust the desk.",
          pl: "Mieszkańcy pozdrawiają się w wejściu; ufają zarządowi.",
        },
        {
          icon: "🌧️",
          when: (c) => c.wet,
          tr: "Yağmur bastırdı; çatı katından kova sesi geliyor.",
          en: "Rain is pouring; buckets clink on the top floor.",
          pl: "Leje; na ostatnim piętrze słychać wiadra.",
        },
        {
          icon: "👟",
          when: (c) => c.wet,
          tr: "Giriş holü ıslak ayakkabı izleriyle doldu.",
          en: "The entrance hall is full of wet shoe prints.",
          pl: "Hol jest pełen mokrych śladów butów.",
        },
        {
          icon: "⛈️",
          when: (c) => c.weather === "storm",
          tr: "Şimşek çaktı; B blokta sigorta attı mı diye bakan var.",
          en: "Lightning struck; someone is checking whether Block B blew a fuse.",
          pl: "Błysnęło; ktoś sprawdza, czy w bloku B nie wywaliło korków.",
        },
        {
          icon: "✅",
          when: (c) => c.open === 0,
          tr: "Masa boş; bina bu gece sakin uyuyor.",
          en: "The desk is clear; the building sleeps quietly tonight.",
          pl: "Biurko puste; budynek śpi dziś spokojnie.",
        },
        {
          icon: "📋",
          when: (c) => c.open >= 3,
          tr: "Kapının altından yeni bir şikâyet dilekçesi itildi.",
          en: "A new complaint slid under the door.",
          pl: "Pod drzwi wsunięto kolejną skargę.",
        },
      ],
    },
  });
})();
