/* Son Köy Manager — the village between two month-ends. Seasons follow the
 * 24-month run (month 1 opens in early spring; the game's own wet months, 3, 9,
 * 15 and 21, bring the rain), people come and go with the population figure. */
(function () {
  "use strict";
  const C = window.TarikCanlilik;
  if (!C) return;
  // Month 1 = March. The game's wet months (month % 6 === 3) then fall in May and November.
  const seasonOf = (month) => {
    const calendar = (month - 1 + 2) % 12; // 0 = January
    return calendar <= 1 || calendar === 11
      ? "winter"
      : calendar <= 4
        ? "spring"
        : calendar <= 7
          ? "summer"
          : "autumn";
  };
  const SEASON_LINE = {
    winter: {
      tr: "Kış bastırdı; sobalar yanıyor, yollar buz.",
      en: "Winter has set in; stoves are lit, roads are ice.",
      pl: "Zima się zaczęła; piece rozpalone, drogi oblodzone.",
    },
    spring: {
      tr: "Bahar geldi; tarlalar ve yollar uyanıyor.",
      en: "Spring is here; fields and roads wake up.",
      pl: "Przyszła wiosna; budzą się pola i drogi.",
    },
    summer: {
      tr: "Yaz sıcağı; hasat ve gurbetçi mevsimi.",
      en: "Summer heat: harvest and homecoming season.",
      pl: "Letni upał: czas żniw i powrotów z miasta.",
    },
    autumn: {
      tr: "Güz geldi; kışlık hazırlığı başladı.",
      en: "Autumn: the winter stores are being laid in.",
      pl: "Jesień: trwają przygotowania do zimy.",
    },
  };
  let popAt = { month: null, value: null };
  let popTrend = 0;
  C.start({
    id: "son-kasaba",
    theme: "light",
    coins: ["butce"],
    vital: ["nufus"],
    danger: (c) =>
      Math.max(
        c.m.butce != null && c.m.butce < 0 ? 1 : c.m.butce != null && c.m.butce < 15000 ? 0.5 : 0,
        c.popTrend <= -15 ? 0.45 : 0,
      ),
    thrive: (c) => (c.popTrend > 0 ? 0.7 : c.m.butce > 200000 ? 0.4 : 0),
    scenes: [
      {
        host: ".town-masthead",
        speakZone: [0.37, 0.78],
        type: "village",
        minWidth: 720,
        // The ledger's own lines stay clear at both ends; the village lives in between.
        mask: "linear-gradient(to right, transparent 0%, transparent 22%, #000 34%, #000 80%, transparent 90%)",
        state: (c) => ({
          season: c.season,
          wet: c.wet,
          night: c.night,
          houses: 18,
          lit: c.m.nufus != null ? Math.max(0.15, Math.min(1, (c.m.nufus - 300) / 600)) : 0.9,
        }),
      },
    ],
    bubbles: {
      first: 9,
      every: [12, 22],
      from: [{ scene: "village", tag: "scene" }],
      lines: [
        {
          tr: "Muhtar, yol ne zaman yapılacak?",
          en: "Headman, when will the road be fixed?",
          pl: "Sołtysie, kiedy naprawicie drogę?",
        },
        {
          tr: "Oğlum İstanbul'a gitti, dönmez artık.",
          en: "My son went to Istanbul; he won't come back.",
          pl: "Mój syn wyjechał do Stambułu; już nie wróci.",
        },
        {
          tr: "Kahvede çay bitmiş, kimse ilgilenmiyor!",
          en: "The café ran out of tea and nobody cares!",
          pl: "W kawiarni skończyła się herbata, nikogo to nie obchodzi!",
        },
        {
          tr: "Bu kış odun yeter mi bilmiyorum.",
          en: "I don't know if the firewood will last this winter.",
          pl: "Nie wiem, czy drewna starczy na tę zimę.",
        },
        {
          tr: "Okul açılırsa torunlar döner.",
          en: "If the school opens, the grandchildren will come back.",
          pl: "Jak otworzą szkołę, wnuki wrócą.",
        },
        {
          tr: "Traktörün lastiği yine patladı.",
          en: "The tractor's tyre burst again.",
          pl: "Znowu pękła opona w traktorze.",
        },
        {
          tr: "Pazar günü düğün var, herkes davetli!",
          en: "There's a wedding on Sunday, everyone's invited!",
          pl: "W niedzielę wesele, wszyscy zaproszeni!",
        },
        {
          tr: "Eczaneye ilaç gelmedi daha.",
          en: "The medicine still hasn't reached the pharmacy.",
          pl: "Lekarstwa wciąż nie dotarły do apteki.",
        },
        {
          when: (c) => c.popTrend < 0,
          tr: "Komşular da gidiyor, köy boşalıyor.",
          en: "The neighbours are leaving too; the village is emptying.",
          pl: "Sąsiedzi też wyjeżdżają; wieś pustoszeje.",
        },
        {
          when: (c) => c.popTrend > 0,
          tr: "Yeni gelenler var, hoş geldiler!",
          en: "Newcomers are here, welcome to them!",
          pl: "Przyjechali nowi, witamy!",
        },
        {
          when: (c) => c.m.butce != null && c.m.butce < 40000,
          tr: "Belediyenin kasası boş diyorlar.",
          en: "They say the village coffers are empty.",
          pl: "Mówią, że kasa gminy jest pusta.",
        },
        {
          when: (c) => c.season === "winter",
          tr: "Yollar buz, ayağınızı denk alın!",
          en: "The roads are icy, watch your step!",
          pl: "Drogi oblodzone, uważajcie!",
        },
        {
          when: (c) => c.season === "summer",
          tr: "Harman zamanı, eller iş başına!",
          en: "Threshing time, everyone to work!",
          pl: "Czas młocki, wszyscy do roboty!",
        },
        {
          when: (c) => c.wet,
          tr: "Bu yağmur ekine iyi gelir.",
          en: "This rain will do the crops good.",
          pl: "Ten deszcz dobrze zrobi zbożu.",
        },
        {
          when: (c) => c.capacityFull,
          tr: "Ekipler bu ay dolu, sıra bekleyeceğiz.",
          en: "The crews are full this month; we'll have to wait.",
          pl: "Ekipy mają komplet w tym miesiącu; poczekamy.",
        },
      ],
    },
    accent: "#8a4b2a",
    metrics: [{ sel: ".town-command__metrics > div", label: "dt", value: "dd" }],
    ids: {
      butce: /bütçe|budget|budżet/,
      nufus: /nüfus|population|ludno/,
      borc: /borç|debt|dług/,
      kapasite: /kapasite|capacity|zdolno/,
    },
    downGoodIds: ["borc"],
    flatIds: ["kapasite"],
    bandBelow: [".town-masthead", "header.town-command"],
    turn: {
      sel: ".town-command__identity span",
      re: /(\d+)\s*\/\s*24/,
      kicker: { tr: "KÖYDE YENİ AY", en: "A NEW MONTH IN THE VILLAGE", pl: "NOWY MIESIĄC WE WSI" },
      label: { tr: "{n}. AY", en: "MONTH {n}", pl: "MIESIĄC {n}" },
      sub: (ctx) =>
        ctx.wet
          ? {
              tr: "Yağmurlu bir ay; çamur ve don riski.",
              en: "A wet month: mud and frost risk.",
              pl: "Deszczowy miesiąc: błoto i ryzyko przymrozków.",
            }
          : SEASON_LINE[ctx.season],
    },
    enter: [
      "#town-panel article",
      "#town-panel .town-lead",
      "#town-panel .town-risk",
      ".town-feed .history-row",
      ".final-file",
    ],
    flash: [".notice"],
    breathe: [{ sel: "#town-advance", when: (ctx) => ctx.capacityFull }],
    read(ctx, $) {
      const month = ctx.turn;
      ctx.season = month != null ? seasonOf(month) : "spring";
      ctx.wet = month != null && month % 6 === 3;
      ctx.night = ctx.hour >= 21 || ctx.hour < 6;
      const capacity = $.text($.$(".town-command__metrics .is-capacity dd"));
      const parts = capacity.match(/(\d+)\s*\/\s*(\d+)/);
      ctx.capacityFull = Boolean(parts && Number(parts[1]) >= Number(parts[2]));
      const pop = ctx.m.nufus;
      if (month != null && pop != null) {
        if (popAt.month == null || month < popAt.month) popAt = { month, value: pop };
        else if (month > popAt.month) {
          popTrend = pop - popAt.value;
          popAt = { month, value: pop };
        }
      } else popAt = { month: null, value: null };
      ctx.popTrend = popTrend;
    },
    ambient: [
      { kind: "snow", count: 32, opacity: 0.95, when: (c) => c.season === "winter" && !c.wet },
      { kind: "leaf", count: 11, opacity: 0.9, when: (c) => c.season === "autumn" && !c.wet },
      {
        kind: "petal",
        count: 12,
        opacity: 0.85,
        color: "rgba(238, 168, 186, 0.85)",
        when: (c) => c.season === "spring" && !c.wet,
      },
      {
        kind: "mote",
        count: 14,
        opacity: 0.8,
        color: "rgba(196, 140, 52, 0.7)",
        when: (c) => c.season === "summer" && !c.night,
      },
      {
        kind: "firefly",
        count: 9,
        opacity: 0.8,
        color: "rgba(150, 190, 40, 0.9)",
        when: (c) => c.season === "summer" && c.night,
      },
      {
        kind: "rain",
        count: 32,
        opacity: 0.7,
        color: "rgba(84, 104, 124, 0.55)",
        when: (c) => c.wet,
      },
      {
        kind: "smoke",
        count: 5,
        opacity: 0.8,
        color: "rgba(120, 108, 96, 0.22)",
        when: (c) => c.season === "winter" || c.season === "autumn",
      },
      { kind: "birds", every: [24, 52], when: (c) => c.season !== "winter" && !c.wet },
    ],
    pulse: {
      title: { tr: "KÖYDE ŞU AN", en: "IN THE VILLAGE", pl: "WE WSI" },
      icon: "🏡",
      where: "bottom-right",
      first: 5,
      every: [16, 30],
      lines: [
        {
          icon: "☕",
          tr: "Kahvede okey masası kuruldu; konu yine yol.",
          en: "The okey table is out at the café; the talk is roads again.",
          pl: "W kawiarni rozstawiono okey; znowu rozmowa o drodze.",
        },
        {
          icon: "🐓",
          tr: "Horozlar köyü erkenden uyandırdı.",
          en: "The roosters woke the village early.",
          pl: "Koguty wcześnie obudziły wieś.",
        },
        {
          icon: "🚜",
          tr: "Bir traktör meydandan toz kaldırarak geçti.",
          en: "A tractor rattles across the square in a cloud of dust.",
          pl: "Traktor przejechał przez plac w tumanie kurzu.",
        },
        {
          icon: "🧓",
          tr: "Çeşme başında iki yaşlı eski günleri konuşuyor.",
          en: "Two elders talk about the old days at the fountain.",
          pl: "Dwóch starszych panów wspomina dawne czasy przy studni.",
        },
        {
          icon: "📮",
          tr: "Postacı turunda; birkaç evin kapısı açılmadı.",
          en: "The postman is on his round; a few doors stay shut.",
          pl: "Listonosz robi obchód; kilka drzwi się nie otwiera.",
        },
        {
          icon: "🐕",
          tr: "Köpekler minibüsü köy çıkışına kadar kovaladı.",
          en: "The dogs chase the minibus to the edge of the village.",
          pl: "Psy gonią busa aż do końca wsi.",
        },
        {
          icon: "📻",
          tr: "Muhtarlıktan radyo sesi geliyor; ilçe haberleri.",
          en: "A radio plays in the headman’s office: district news.",
          pl: "Z biura sołtysa dobiega radio: wiadomości z powiatu.",
        },
        {
          icon: "🧺",
          tr: "Bahçelerde çamaşırlar iplere asıldı.",
          en: "Washing hangs on the lines in the gardens.",
          pl: "W ogrodach suszy się pranie.",
        },
        {
          icon: "💸",
          when: (c) => c.m.butce != null && c.m.butce < 40000,
          tr: "Köy kasası inceldi; çay parası bile hesapta.",
          en: "The village purse is thin; even tea money is counted.",
          pl: "Kasa wsi jest chuda; liczy się nawet każda herbata.",
        },
        {
          icon: "🏦",
          when: (c) => c.m.borc != null && c.m.borc > 60000,
          tr: "Bankanın mektubu muhtarlığın masasında bekliyor.",
          en: "The bank’s letter waits on the headman’s desk.",
          pl: "List z banku czeka na biurku sołtysa.",
        },
        {
          icon: "🚚",
          when: (c) => c.popTrend < 0,
          tr: "Bir hane daha eşyalarını kamyonete yüklüyor.",
          en: "Another household loads its things onto a truck.",
          pl: "Kolejna rodzina pakuje dobytek na ciężarówkę.",
        },
        {
          icon: "🏚️",
          when: (c) => c.popTrend < 0,
          tr: "Üst mahallede bir evin panjurları daha kapandı.",
          en: "Shutters closed on one more house up the hill.",
          pl: "W górnej części wsi zamknięto okiennice kolejnego domu.",
        },
        {
          icon: "👧",
          when: (c) => c.popTrend > 0,
          tr: "Okul yolunda yeniden çocuk sesi var.",
          en: "Children’s voices are back on the school road.",
          pl: "Na drodze do szkoły znów słychać dzieci.",
        },
        {
          icon: "🧳",
          when: (c) => c.popTrend > 0,
          tr: "Şehirden dönen bir aile eski evini havalandırıyor.",
          en: "A family back from the city is airing out its old house.",
          pl: "Rodzina wracająca z miasta wietrzy stary dom.",
        },
        {
          icon: "🛠️",
          when: (c) => c.capacityFull,
          tr: "Ekipler bu ay doldu; kürekler kapı önünde dinleniyor.",
          en: "The crews are fully booked this month; the shovels rest by the door.",
          pl: "Ekipy mają komplet na ten miesiąc; łopaty odpoczywają pod drzwiami.",
        },
        {
          icon: "🔥",
          when: (c) => c.season === "winter",
          tr: "Sobalar yandı; köyün üstünde odun dumanı var.",
          en: "Stoves are lit; wood smoke hangs over the village.",
          pl: "Piece rozpalone; nad wsią unosi się dym z drewna.",
        },
        {
          icon: "🧊",
          when: (c) => c.season === "winter",
          tr: "Çeşmenin ağzı buz tuttu.",
          en: "The fountain spout has frozen.",
          pl: "Wylot studni zamarzł.",
        },
        {
          icon: "🌸",
          when: (c) => c.season === "spring",
          tr: "Erik ağaçları çiçek açtı.",
          en: "The plum trees are in blossom.",
          pl: "Śliwy zakwitły.",
        },
        {
          icon: "🐑",
          when: (c) => c.season === "spring",
          tr: "Sürü yaylaya çıkmaya hazırlanıyor.",
          en: "The flock is getting ready for the high pasture.",
          pl: "Stado szykuje się do wyjścia na hale.",
        },
        {
          icon: "🌾",
          when: (c) => c.season === "summer",
          tr: "Tarlalardan biçerdöver sesi geliyor.",
          en: "Combine harvesters hum in the fields.",
          pl: "Na polach słychać kombajny.",
        },
        {
          icon: "🍉",
          when: (c) => c.season === "summer",
          tr: "Yol kenarına karpuz tezgâhı kuruldu.",
          en: "A watermelon stall went up by the road.",
          pl: "Przy drodze stanął stragan z arbuzami.",
        },
        {
          icon: "🌰",
          when: (c) => c.season === "autumn",
          tr: "Cevizler silkeleniyor; çocuklar torba torba topluyor.",
          en: "Walnut trees are being shaken; kids fill bags.",
          pl: "Strząsają orzechy; dzieci zbierają je do worków.",
        },
        {
          icon: "🪵",
          when: (c) => c.season === "autumn",
          tr: "Kışlık odunlar avlulara istifleniyor.",
          en: "Winter firewood is being stacked in the yards.",
          pl: "Na podwórkach układa się drewno na zimę.",
        },
        {
          icon: "🌧️",
          when: (c) => c.wet,
          tr: "Yağmur toprak yolu çamura çevirdi.",
          en: "The rain turned the dirt road to mud.",
          pl: "Deszcz zamienił polną drogę w błoto.",
        },
      ],
    },
  });
})();
