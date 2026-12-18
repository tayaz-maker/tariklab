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
    coins: ["kasa"],
    vital: ["guven", "bina"],
    danger: (c) =>
      Math.max(
        c.m.guven != null && c.m.guven < 35 ? (35 - c.m.guven) / 30 + 0.3 : 0,
        c.m.kasa != null && c.m.kasa < 0 ? 1 : c.m.kasa != null && c.m.kasa < 1500 ? 0.45 : 0,
        c.m.bina != null && c.m.bina < 35 ? (35 - c.m.bina) / 30 + 0.3 : 0,
      ),
    thrive: (c) => (c.m.guven >= 75 && c.m.kasa > 8000 ? 0.7 : c.m.guven >= 70 ? 0.4 : 0),
    scenes: [
      {
        host: ".apt-head",
        speakZone: [0.5, 0.95],
        minWidth: 600,
        type: "estate",
        mask: "linear-gradient(to right, rgba(0,0,0,0.25) 0%, rgba(0,0,0,0.55) 32%, #000 62%)",
        state: (c) => ({
          blocks: c.blocks,
          weather: c.weather,
          condition: c.m.bina,
          trust: c.m.guven,
        }),
      },
    ],
    bubbles: {
      first: 9,
      every: [12, 22],
      from: [
        { sel: ".resident", name: "strong", tag: "person" },
        { scene: "estate", tag: "scene" },
      ],
      lines: [
        {
          tag: "person",
          tr: "Asansör yine mi bozuk?",
          en: "Is the lift broken again?",
          pl: "Winda znowu zepsuta?",
        },
        {
          tag: "person",
          tr: "Aidatı bu ay biraz geç yatıracağım, kusura bakmayın.",
          en: "I'll pay the dues a little late this month, sorry.",
          pl: "W tym miesiącu zapłacę czynsz trochę później, przepraszam.",
        },
        {
          tag: "person",
          tr: "Merdiven ışığı yanmıyor, biri düşecek!",
          en: "The stair light is out, someone will fall!",
          pl: "Światło na klatce nie działa, ktoś się przewróci!",
        },
        {
          tag: "person",
          tr: "Çatıdan su damlıyor, haberiniz olsun.",
          en: "Water is dripping from the roof, just so you know.",
          pl: "Z dachu kapie woda, żebyście wiedzieli.",
        },
        {
          tag: "person",
          tr: "Toplantıda ben de söz istiyorum.",
          en: "I want to speak at the meeting too.",
          pl: "Ja też chcę zabrać głos na zebraniu.",
        },
        {
          tag: "person",
          tr: "Kasada ne kadar var, açıklayın lütfen.",
          en: "Please tell us how much is in the cash box.",
          pl: "Proszę powiedzieć, ile jest w kasie.",
        },
        {
          tag: "person",
          tr: "Otoparka yine yabancı araba girmiş!",
          en: "A stranger's car is in the car park again!",
          pl: "Na parkingu znowu stoi obce auto!",
        },
        {
          tag: "person",
          when: (c) => c.m.guven != null && c.m.guven < 40,
          tr: "Bu yönetimle olmaz, imza toplayacağız.",
          en: "This can't go on; we're collecting signatures.",
          pl: "Tak dalej nie można, zbieramy podpisy.",
        },
        {
          tag: "person",
          when: (c) => c.m.guven >= 70,
          tr: "Eline sağlık, bina toparlandı.",
          en: "Well done, the building is in shape again.",
          pl: "Dobra robota, budynek wrócił do formy.",
        },
        {
          tag: "person",
          when: (c) => c.m.bina != null && c.m.bina < 50,
          tr: "Bodrumdaki rutubet çocukları hasta edecek.",
          en: "The damp in the basement will make the kids ill.",
          pl: "Wilgoć w piwnicy rozchoruje dzieci.",
        },
        {
          tag: "scene",
          tr: "Kim çalıyor bu saatte zili?",
          en: "Who's ringing the bell at this hour?",
          pl: "Kto dzwoni o tej porze?",
        },
        {
          tag: "scene",
          tr: "Kısın şu televizyonun sesini!",
          en: "Turn that TV down!",
          pl: "Ściszcie ten telewizor!",
        },
        {
          tag: "scene",
          tr: "Çocuklar, eve girin artık!",
          en: "Kids, come inside now!",
          pl: "Dzieci, do domu!",
        },
        {
          tag: "scene",
          tr: "Köpeği gezdiriyorum, beş dakikaya dönerim.",
          en: "Walking the dog, back in five.",
          pl: "Wychodzę z psem, wrócę za pięć minut.",
        },
        {
          tag: "scene",
          tr: "Yarın pazara giden var mı?",
          en: "Anyone going to the market tomorrow?",
          pl: "Ktoś idzie jutro na targ?",
        },
        {
          tag: "scene",
          when: (c) => c.wet,
          tr: "Yağmur başladı, çamaşırları toplayın!",
          en: "It's raining, bring the washing in!",
          pl: "Pada, zbierzcie pranie!",
        },
        {
          tag: "scene",
          when: (c) => c.weather === "storm",
          tr: "Sizde de elektrik gitti mi?",
          en: "Did your power go too?",
          pl: "U was też nie ma prądu?",
        },
      ],
    },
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
      ctx.blocks = $.num($.text($.$(".apt-head .muted"))) || 2;
    },
    ambient: [
      { kind: "star", count: 30, opacity: 0.8, when: (ctx) => !ctx.wet },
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
      first: 5,
      every: [16, 30],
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
