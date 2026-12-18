/* TC SIM — one life in the city. The weeks are dated (four decision weeks a
 * month), so the season, the rain and the city's mood follow the calendar on
 * the top bar; the street lines follow cash, debt, health and the city you live in. */
(function () {
  "use strict";
  const C = window.TarikCanlilik;
  if (!C) return;
  const CAL = '.top-meta [data-meta="calendar"]';
  const turnOf = (text) => {
    const p = C.dateParts(text);
    if (!p) return null;
    return p.y * 48 + (p.m - 1) * 4 + Math.min(3, Math.floor((p.d - 1) / 7));
  };
  const seasonOf = (m) =>
    m === 12 || m <= 2 ? "winter" : m <= 5 ? "spring" : m <= 8 ? "summer" : "autumn";
  C.start({
    id: "tc-sim",
    theme: "dark",
    coins: ["kasa"],
    vital: ["saglik"],
    danger: (c) =>
      Math.max(
        c.m.saglik != null && c.m.saglik < 35 ? (35 - c.m.saglik) / 30 + 0.3 : 0,
        c.m.kasa != null && c.m.kasa < 0 ? 1 : c.m.kasa != null && c.m.kasa < 500 ? 0.4 : 0,
      ),
    thrive: (c) => (c.m.servet > 150000 ? 0.6 : 0),
    scenes: [
      {
        host: ".workspace-head",
        speakZone: [0.55, 0.96],
        type: "city",
        minWidth: 600,
        mask: "linear-gradient(to right, rgba(0,0,0,0.25) 0%, rgba(0,0,0,0.5) 30%, #000 62%)",
        state: (c) => ({
          city: c.city || "istanbul",
          season: c.season,
          wet: c.wet,
          snow: c.snow,
          hour: c.hour,
        }),
      },
    ],
    bubbles: {
      first: 9,
      every: [12, 22],
      from: [{ scene: "city", tag: "scene" }],
      lines: [
        {
          tag: "scene",
          when: (c) => c.city === "istanbul",
          tr: "Vapur kalkıyor, koşun!",
          en: "The ferry's leaving, run!",
          pl: "Prom odpływa, biegiem!",
        },
        {
          tag: "scene",
          tr: "Simit, taze simit!",
          en: "Simit, fresh simit!",
          pl: "Simit, świeży simit!",
        },
        { tag: "scene", tr: "Taksi! Taksi!", en: "Taxi! Taxi!", pl: "Taksówka! Taksówka!" },
        {
          tag: "scene",
          tr: "Trafik yine kilit.",
          en: "Traffic is gridlocked again.",
          pl: "Znowu korek.",
        },
        {
          tag: "scene",
          when: (c) => c.city !== "ankara",
          tr: "Martılara simit atmayın!",
          en: "Don't feed simit to the gulls!",
          pl: "Nie karmcie mew simitem!",
        },
        {
          tag: "scene",
          when: (c) => c.wet,
          tr: "Şemsiyem nerede?",
          en: "Where's my umbrella?",
          pl: "Gdzie mój parasol?",
        },
        {
          tag: "scene",
          tr: "Dolmuş! İki kişi var mı?",
          en: "Minibus! Room for two?",
          pl: "Bus! Są dwa miejsca?",
        },
        {
          tag: "scene",
          tr: "Çay söyleyeyim mi?",
          en: "Shall I order tea?",
          pl: "Zamówić herbatę?",
        },
        {
          tag: "scene",
          tr: "Kira yine arttı, duydun mu?",
          en: "Rent went up again, heard?",
          pl: "Czynsz znowu w górę, słyszałeś?",
        },
        {
          tag: "scene",
          when: (c) => c.hour >= 18 || c.hour < 6,
          tr: "Eve geç kaldım yine.",
          en: "Late home again.",
          pl: "Znowu późno do domu.",
        },
        {
          tag: "scene",
          when: (c) => c.season === "summer",
          tr: "Sıcaktan eriyoruz!",
          en: "We're melting out here!",
          pl: "Topimy się z gorąca!",
        },
        {
          tag: "scene",
          tr: "Maaş yattı mı?",
          en: "Has payday landed?",
          pl: "Wypłata już jest?",
        },
      ],
    },
    accent: "#f2c14e",
    bandBelow: [".game-toolbar", ".game-topbar", "header"],
    metrics: [
      { sel: '.top-meta [data-meta="cash"]', id: "kasa" },
      { sel: ".life-status > div", label: "dt", value: "dd" },
    ],
    ids: {
      nakit: /^(nakit|cash|gotówka)/,
      banka: /banka|bank/,
      servet: /servet|net worth|majątek/,
      borc: /borç|debt|dług/,
      saglik: /sağlık|health|zdrow/,
      karar: /karar|decision|decyz/,
      tarih: /gün \/ hafta|date \/ week|day \/ week|data \/ tydz|dzień/,
    },
    downGoodIds: ["borc"],
    flatIds: ["karar"],
    quietIds: ["nakit", "tarih"],
    turn: {
      sel: CAL,
      parse: (text) => turnOf(text),
      kicker: { tr: "YENİ HAFTA", en: "A NEW WEEK", pl: "NOWY TYDZIEŃ" },
      label: (_value, ctx) =>
        (ctx && ctx.dateText) || { tr: "YENİ HAFTA", en: "NEW WEEK", pl: "NOWY TYDZIEŃ" },
      sub: (ctx) =>
        ctx.season === "winter"
          ? {
              tr: "Kış; faturalar ve soba kokusu.",
              en: "Winter: bills and the smell of stoves.",
              pl: "Zima: rachunki i zapach pieców.",
            }
          : ctx.season === "summer"
            ? {
                tr: "Yaz; şehir sıcak, sahil kalabalık.",
                en: "Summer: the city is hot, the shore crowded.",
                pl: "Lato: miasto rozgrzane, brzeg zatłoczony.",
              }
            : ctx.season === "spring"
              ? {
                  tr: "Bahar; şehir yeniden sokağa çıkıyor.",
                  en: "Spring: the city comes back out to the streets.",
                  pl: "Wiosna: miasto wraca na ulice.",
                }
              : {
                  tr: "Güz; yağmurlu sabahlar, erken akşamlar.",
                  en: "Autumn: rainy mornings, early evenings.",
                  pl: "Jesień: deszczowe poranki, wczesne wieczory.",
                },
    },
    enter: [
      ".workspace .panel",
      ".workspace .option-card",
      ".workspace .metric-panel",
      ".workspace .wealth-card",
    ],
    flash: [".agenda-panel p:not(.agenda-title):not(.eyebrow)"],
    breathe: [
      {
        sel: ".week-control .button-primary, .game-toolbar .button-primary",
        when: (ctx) => ctx.m.karar === 0,
      },
    ],
    read(ctx, $) {
      const raw = $.text($.$(CAL));
      const p = C.dateParts(raw);
      ctx.month = p ? p.m : null;
      ctx.season = p ? seasonOf(p.m) : "spring";
      ctx.dateText = raw
        .split("·")[0]
        .trim()
        .toLocaleUpperCase(ctx.lang === "en" ? "en" : ctx.lang === "pl" ? "pl" : "tr");
      const where = $.text($.$('.top-meta [data-meta="location"]')).toLocaleLowerCase("tr");
      ctx.city = /ankara/.test(where)
        ? "ankara"
        : /izmir|i̇zmir/.test(where)
          ? "izmir"
          : /istanbul|i̇stanbul/.test(where)
            ? "istanbul"
            : "";
      const roll = ctx.turn != null ? C.seeded(ctx.turn) : 1;
      ctx.wet = roll < (ctx.season === "summer" ? 0.08 : 0.3);
      ctx.snow = ctx.season === "winter" && roll < 0.12;
    },
    ambient: [
      {
        kind: "mote",
        count: 14,
        opacity: 0.55,
        color: "rgba(255, 210, 120, 0.7)",
        when: (c) => !c.wet && !c.snow,
      },
      { kind: "rain", count: 36, opacity: 0.55, when: (c) => c.wet && !c.snow },
      { kind: "snow", count: 30, opacity: 0.8, when: (c) => c.snow },
      { kind: "sweep", every: [32, 70], color: "rgba(255, 228, 170, 0.07)" },
      { kind: "vignette", opacity: 0.7, color: "rgba(0, 0, 0, 0.25)" },
    ],
    pulse: {
      title: { tr: "ŞEHİRDE ŞU AN", en: "IN THE CITY", pl: "W MIEŚCIE" },
      icon: "🏙️",
      where: "bottom-right",
      quiet: ".start-wrap, .job-outcome, [data-outcome-moment]",
      first: 5,
      every: [16, 30],
      lines: [
        {
          icon: "💭",
          tr: "Annemi aramalıyım.",
          en: "I should call my mum.",
          pl: "Powinienem zadzwonić do mamy.",
        },
        {
          icon: "💭",
          tr: "Bir kahve içsem iyi olacak.",
          en: "A coffee would do me good.",
          pl: "Kawa dobrze by mi zrobiła.",
        },
        {
          icon: "💭",
          tr: "Bu hafta neye yetişeceğim?",
          en: "What will I manage this week?",
          pl: "Na co starczy mi czasu w tym tygodniu?",
        },
        {
          icon: "💭",
          when: (c) => c.m.kasa != null && c.m.kasa < 2000,
          tr: "Ay sonu nasıl gelecek?",
          en: "How will I make it to the end of the month?",
          pl: "Jak dociągnę do końca miesiąca?",
        },
        {
          icon: "💭",
          when: (c) => c.m.borc > 0,
          tr: "Şu taksitler bir bitse…",
          en: "If only these instalments were over…",
          pl: "Gdyby tylko te raty się skończyły…",
        },
        {
          icon: "💭",
          when: (c) => c.m.saglik != null && c.m.saglik < 50,
          tr: "Bir doktora görünmem lazım.",
          en: "I need to see a doctor.",
          pl: "Muszę iść do lekarza.",
        },
        {
          icon: "💭",
          when: (c) => c.m.karar === 0,
          tr: "Bu hafta iyi iş çıkardım.",
          en: "I did well this week.",
          pl: "Dobrze mi poszło w tym tygodniu.",
        },
        {
          icon: "🚌",
          tr: "Otobüs durağında kalabalık; biri kartına bakiye yüklüyor.",
          en: "A crowd at the bus stop; someone tops up a transit card.",
          pl: "Tłum na przystanku; ktoś doładowuje kartę miejską.",
        },
        {
          icon: "🥯",
          tr: "Simitçi tezgâhını kurdu; ilk çaylar demleniyor.",
          en: "The simit seller set up his stand; the first tea is brewing.",
          pl: "Sprzedawca simitów rozstawił stragan; parzy się pierwsza herbata.",
        },
        {
          icon: "📱",
          tr: "Aile grubunda bir bayram fotoğrafı daha.",
          en: "One more holiday photo in the family group chat.",
          pl: "Kolejne świąteczne zdjęcie na rodzinnym czacie.",
        },
        {
          icon: "🛒",
          tr: "Markette etiketler yine değişmiş.",
          en: "The price tags at the market have changed again.",
          pl: "W sklepie znowu zmieniły się ceny.",
        },
        {
          icon: "🏗️",
          tr: "Mahallede bir bina daha yıkılıyor; yerine site gelecek.",
          en: "Another building is coming down nearby; a gated block will replace it.",
          pl: "W okolicy burzą kolejny budynek; powstanie osiedle.",
        },
        {
          icon: "🐈",
          tr: "Apartman kedisi kapının önünde seni bekliyor.",
          en: "The building cat waits for you at the door.",
          pl: "Kot z kamienicy czeka na ciebie pod drzwiami.",
        },
        {
          icon: "📦",
          tr: "Kargo yine komşuya bırakılmış.",
          en: "Your parcel was left with the neighbour again.",
          pl: "Paczkę znowu zostawiono u sąsiada.",
        },
        {
          icon: "⛴️",
          when: (c) => c.city === "istanbul",
          tr: "Vapur iskeleden kalktı; martılar simit peşinde.",
          en: "The ferry pulls away; gulls chase the simit crumbs.",
          pl: "Prom odbija od przystani; mewy gonią okruchy simitów.",
        },
        {
          icon: "🚇",
          when: (c) => c.city === "istanbul",
          tr: "Metrobüs yine tıklım tıklım.",
          en: "The metrobus is packed again.",
          pl: "Metrobus znowu pęka w szwach.",
        },
        {
          icon: "🏛️",
          when: (c) => c.city === "ankara",
          tr: "Kızılay’da trafik kilit; korna sesleri bulvarı doldurdu.",
          en: "Kızılay is gridlocked; horns fill the boulevard.",
          pl: "Kızılay stoi w korku; klaksony wypełniają bulwar.",
        },
        {
          icon: "🌊",
          when: (c) => c.city === "izmir",
          tr: "Kordon’da imbat esiyor; banklar dolu.",
          en: "The sea breeze blows along the Kordon; the benches are full.",
          pl: "Na Kordonie wieje bryza; ławki są pełne.",
        },
        {
          icon: "💳",
          when: (c) => c.m.kasa != null && c.m.kasa < 2000,
          tr: "Kart ekstresi geldi; ay sonu yakın.",
          en: "The card statement arrived; the end of the month is close.",
          pl: "Przyszedł wyciąg z karty; koniec miesiąca blisko.",
        },
        {
          icon: "📉",
          when: (c) => c.m.borc != null && c.m.borc > 0,
          tr: "Bankadan hatırlatma mesajı: taksit günü yaklaşıyor.",
          en: "A reminder text from the bank: an instalment is due soon.",
          pl: "SMS z banku: zbliża się termin raty.",
        },
        {
          icon: "💰",
          when: (c) => c.m.servet != null && c.m.servet > 100000,
          tr: "Kuzenin “bir iş kuralım mı?” diye yazdı.",
          en: "Your cousin texted: “Shall we start a business?”",
          pl: "Kuzyn napisał: „Może założymy firmę?”",
        },
        {
          icon: "🩺",
          when: (c) => c.m.saglik != null && c.m.saglik < 50,
          tr: "Sırtındaki ağrı merdivende kendini hatırlattı.",
          en: "The ache in your back reminded you on the stairs.",
          pl: "Ból pleców przypomniał o sobie na schodach.",
        },
        {
          icon: "🗓️",
          when: (c) => c.m.karar === 0,
          tr: "Bu haftanın işleri bitti; akşam senin.",
          en: "This week’s work is done; the evening is yours.",
          pl: "Sprawy na ten tydzień załatwione; wieczór jest twój.",
        },
        {
          icon: "☔",
          when: (c) => c.wet,
          tr: "Yağmur bastırdı; şemsiyeciler köşe başlarında.",
          en: "Rain set in; umbrella sellers appear on the corners.",
          pl: "Rozpadało się; na rogach pojawili się sprzedawcy parasoli.",
        },
        {
          icon: "❄️",
          when: (c) => c.snow,
          tr: "Kar yağıyor; okulların tatil olup olmayacağı konuşuluyor.",
          en: "It’s snowing; everyone asks whether schools will close.",
          pl: "Pada śnieg; wszyscy pytają, czy szkoły będą zamknięte.",
        },
        {
          icon: "🍉",
          when: (c) => c.season === "summer",
          tr: "Sahil yolu piknikçilerle doldu.",
          en: "The shore road filled up with picnickers.",
          pl: "Nadmorska droga zapełniła się piknikowiczami.",
        },
        {
          icon: "🍂",
          when: (c) => c.month === 9,
          tr: "Okullar açıldı; servisler sokağı tıkadı.",
          en: "Schools are back; school buses block the street.",
          pl: "Szkoły ruszyły; szkolne busy blokują ulicę.",
        },
      ],
    },
  });
})();
