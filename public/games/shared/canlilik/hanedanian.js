/* HANEDANIAN — the world map breathes with the game clock: dawn and dusk warm
 * the land, night darkens it and lights fireflies, cloud shadows and birds cross
 * in daylight. The chronicle notes what the stores and influence say. */
(function () {
  "use strict";
  const C = window.TarikCanlilik;
  if (!C) return;
  const MAP = "#world-map";
  const hourOf = (text) => {
    const match = String(text || "").match(/(\d{1,2}):(\d{2})/);
    return match ? Number(match[1]) + Number(match[2]) / 60 : null;
  };
  // 0 by day, rising to 1 at midnight; dawn/dusk handled separately.
  const nightLevel = (h) =>
    h == null ? 0 : h >= 21 || h < 4 ? 1 : h >= 19 ? (h - 19) / 2 : h < 6 ? 1 - (h - 4) / 2 : 0;
  const glowLevel = (h) =>
    h == null
      ? 0
      : h >= 17 && h < 20
        ? 1 - Math.abs(h - 18.5) / 1.5
        : h >= 5 && h < 8
          ? 1 - Math.abs(h - 6.5) / 1.5
          : 0;
  C.start({
    id: "hanedanian",
    theme: "dark",
    vital: ["erzak"],
    danger: (c) =>
      c.m.erzak != null && c.m.erzak < 60 ? 0.7 : c.m.erzak != null && c.m.erzak < 120 ? 0.35 : 0,
    thrive: (c) => (c.m.nufuz >= 100 ? 0.6 : 0),
    bubbles: {
      first: 9,
      every: [12, 22],
      from: [{ sel: "#settlement-rail .settlement-card", name: "strong", tag: "town" }],
      lines: [
        {
          tr: "{name} ocakları tütüyor, beyim.",
          en: "{name}'s hearths are smoking, my lord.",
          pl: "W {name} dymią paleniska, panie.",
        },
        {
          tr: "Ustalar iş bekliyor; yeni bir yapı emredin.",
          en: "The masters await work; order a new building.",
          pl: "Mistrzowie czekają na pracę; zleć nową budowlę.",
        },
        {
          tr: "Gözcüler sınırdan döndü; yollar açık.",
          en: "The scouts are back from the border; the roads are open.",
          pl: "Zwiadowcy wrócili z granicy; drogi są otwarte.",
        },
        {
          tr: "Kervancılar ikinci bir yurt soruyor.",
          en: "The caravan masters ask about a second town.",
          pl: "Karawaniarze pytają o drugą osadę.",
        },
        {
          when: (c) => c.m.erzak > 700,
          tr: "Ambarlar doldu taştı, beyim!",
          en: "The granaries are overflowing, my lord!",
          pl: "Spichlerze pękają w szwach, panie!",
        },
        {
          when: (c) => c.m.erzak != null && c.m.erzak < 150,
          tr: "Erzak azalıyor; halk söyleniyor.",
          en: "Food is running low; the people grumble.",
          pl: "Żywności ubywa; lud szemrze.",
        },
        {
          when: (c) => c.m.demir != null && c.m.demir < 80,
          tr: "Demir yetmiyor; ordu kılıç bekliyor.",
          en: "There isn't enough iron; the army waits for swords.",
          pl: "Brakuje żelaza; wojsko czeka na miecze.",
        },
        {
          when: (c) => c.m.nufuz >= 80,
          tr: "Komşu beyler adınızı anıyor.",
          en: "The neighbouring lords speak your name.",
          pl: "Sąsiedni panowie wymieniają twoje imię.",
        },
        {
          when: (c) => c.night > 0.6,
          tr: "Gece nöbeti başladı; meşaleler yandı.",
          en: "The night watch has begun; the torches are lit.",
          pl: "Zaczęła się nocna warta; zapłonęły pochodnie.",
        },
      ],
    },
    accent: "#d4b26a",
    bandBelow: [".commandline", "header.topbar"],
    metrics: [{ sel: "#resources .resource", label: "span", value: "b", min: 20, minRel: 0.06 }],
    ids: {
      erzak: /erzak|food|żywno/,
      kereste: /kereste|timber|wood|drewn/,
      tas: /^taş|^stone|kamie/,
      demir: /demir|iron|żelaz/,
      nufuz: /nüfuz|influence|wpływ/,
    },
    turn: {
      sel: "#game-date",
      re: /(\d+)/,
      cooldown: 40,
      kicker: { tr: "YERYÜZÜ DEFTERİ", en: "THE WORLD LEDGER", pl: "KSIĘGA ŚWIATA" },
      label: { tr: "{n}. GÜN", en: "DAY {n}", pl: "DZIEŃ {n}" },
      sub: () => ({
        tr: "Ocaklar tütüyor; kervanlar yolda.",
        en: "Hearths smoke; caravans are on the road.",
        pl: "Dymią paleniska; karawany są w drodze.",
      }),
    },
    enter: [
      "#section-view .card",
      "#inspector .card",
      "#settlement-rail .rail-objective",
      "#section-view .report",
    ],
    flash: ["#toast"],
    read(ctx, $) {
      const h = hourOf($.text($.$("#game-date")));
      ctx.gameHour = h;
      ctx.night = nightLevel(h);
      ctx.glow = glowLevel(h);
      ctx.day = h != null && ctx.night < 0.3;
      ctx.wet = ctx.turn != null && C.seeded(ctx.turn * 13 + 5) < 0.18;
    },
    ambient: [
      // Plain translucent veils: WebKit does not blend a layer over a canvas.
      {
        kind: "tint",
        region: MAP,
        inside: true,
        color: "rgba(10, 18, 46, 0.36)",
        level: (c) => c.night,
      },
      {
        kind: "tint",
        region: MAP,
        inside: true,
        color: "rgba(255, 150, 70, 0.12)",
        level: (c) => c.glow,
      },
      {
        kind: "cloud",
        region: MAP,
        inside: true,
        count: 3,
        opacity: 0.9,
        when: (c) => !c.night || c.night < 0.5,
      },
      {
        kind: "mist",
        region: MAP,
        inside: true,
        count: 2,
        opacity: 0.7,
        when: (c) => c.glow > 0.2,
      },
      { kind: "birds", region: MAP, inside: true, every: [18, 42], when: (c) => c.day && !c.wet },
      {
        kind: "firefly",
        region: MAP,
        inside: true,
        count: 10,
        opacity: 0.9,
        when: (c) => c.night > 0.6,
      },
      { kind: "rain", region: MAP, inside: true, count: 30, opacity: 0.5, when: (c) => c.wet },
    ],
    pulse: {
      title: { tr: "VAKAYİNAME", en: "CHRONICLE", pl: "KRONIKA" },
      icon: "📜",
      where: "bottom-center",
      offset: () => {
        const map = document.querySelector(MAP);
        if (!map) return null;
        const r = map.getBoundingClientRect();
        if (r.width < 10) return null;
        return {
          left: Math.round(r.left + r.width / 2),
          bottom: Math.round(window.innerHeight - r.bottom + 54),
        };
      },
      first: 6,
      every: [16, 30],
      active: (c) => c.turn != null,
      lines: [
        {
          icon: "🐎",
          tr: "Bir ulak tozlu yoldan başkente doğru dörtnala geçti.",
          en: "A messenger gallops down the dusty road to the capital.",
          pl: "Goniec pędzi zakurzoną drogą do stolicy.",
        },
        {
          icon: "🐫",
          tr: "Bir kervan yol hanında geceyi geçirdi.",
          en: "A caravan spent the night at the road inn.",
          pl: "Karawana spędziła noc w przydrożnym zajeździe.",
        },
        {
          icon: "🔥",
          tr: "Ocakların dumanı sabah sisine karışıyor.",
          en: "Hearth smoke mixes with the morning mist.",
          pl: "Dym z palenisk miesza się z poranną mgłą.",
        },
        {
          icon: "🔨",
          tr: "Demirci örsünü gece geç saate kadar dövüyor.",
          en: "The smith hammers on the anvil late into the night.",
          pl: "Kowal kuje na kowadle do późnej nocy.",
        },
        {
          icon: "📜",
          tr: "Divan kâtibi yeni bir defter açtı.",
          en: "The divan scribe opened a new ledger.",
          pl: "Pisarz dywanu otworzył nową księgę.",
        },
        {
          icon: "🐑",
          tr: "Çobanlar sürüyü yaylaya çıkarıyor.",
          en: "Shepherds drive the flock up to the high pasture.",
          pl: "Pasterze pędzą stado na hale.",
        },
        {
          icon: "🦅",
          tr: "Gözcüler sınır tepelerinin üstünde kartal gördü.",
          en: "Scouts saw an eagle over the border hills.",
          pl: "Zwiadowcy widzieli orła nad granicznymi wzgórzami.",
        },
        {
          icon: "🍞",
          when: (c) => c.m.erzak != null && c.m.erzak < 150,
          tr: "Ambarın dibi göründü; ekmek kuyruğu uzuyor.",
          en: "The granary floor is showing; the bread line grows.",
          pl: "Widać dno spichlerza; kolejka po chleb rośnie.",
        },
        {
          icon: "🪓",
          when: (c) => c.m.kereste != null && c.m.kereste < 100,
          tr: "Kereste azaldı; ormana yeni baltacılar gönderildi.",
          en: "Timber is short; more woodcutters are sent to the forest.",
          pl: "Brakuje drewna; do lasu wysłano kolejnych drwali.",
        },
        {
          icon: "🪨",
          when: (c) => c.m.tas != null && c.m.tas < 100,
          tr: "Taş ocağında iş yavaşladı; ustalar sabırsız.",
          en: "Work at the quarry slowed; the masons grow impatient.",
          pl: "Praca w kamieniołomie zwolniła; murarze się niecierpliwią.",
        },
        {
          icon: "⚒️",
          when: (c) => c.m.demir != null && c.m.demir < 80,
          tr: "Demir yetmiyor; demirciler hurda topluyor.",
          en: "Iron is scarce; the smiths collect scrap.",
          pl: "Brakuje żelaza; kowale zbierają złom.",
        },
        {
          icon: "👑",
          when: (c) => c.m.nufuz != null && c.m.nufuz >= 80,
          tr: "Komşu beyler sana elçi göndermeyi konuşuyor.",
          en: "Neighbouring lords talk of sending you envoys.",
          pl: "Sąsiedni panowie rozważają wysłanie do ciebie posłów.",
        },
        {
          icon: "🤫",
          when: (c) => c.m.nufuz != null && c.m.nufuz < 20,
          tr: "Divanda sözün henüz hafif; beyler bekliyor.",
          en: "Your word still weighs little in the divan; the lords wait.",
          pl: "Twoje słowo w dywanie wciąż mało waży; panowie czekają.",
        },
        {
          icon: "🌙",
          when: (c) => c.night > 0.6,
          tr: "Nöbetçiler surda meşaleleri yaktı.",
          en: "Sentries lit the torches on the walls.",
          pl: "Strażnicy zapalili pochodnie na murach.",
        },
        {
          icon: "🦉",
          when: (c) => c.night > 0.6,
          tr: "Baykuş ötüyor; köyler uykuda.",
          en: "An owl calls; the villages sleep.",
          pl: "Pohukuje sowa; wsie śpią.",
        },
        {
          icon: "🌅",
          when: (c) => c.glow > 0.3 && c.gameHour < 12,
          tr: "Şafak söktü; pazar yeri kuruluyor.",
          en: "Dawn breaks; the market is being set up.",
          pl: "Świta; rozstawia się targ.",
        },
        {
          icon: "🌇",
          when: (c) => c.glow > 0.3 && c.gameHour > 12,
          tr: "Güneş batarken kapılar kapanıyor.",
          en: "The gates close as the sun goes down.",
          pl: "O zachodzie słońca zamyka się bramy.",
        },
        {
          icon: "🌧️",
          when: (c) => c.wet,
          tr: "Yağmur yolları ağırlaştırdı; arabalar çamura saplanıyor.",
          en: "Rain weighs on the roads; carts sink in the mud.",
          pl: "Deszcz rozmiękczył drogi; wozy grzęzną w błocie.",
        },
      ],
    },
  });
})();
