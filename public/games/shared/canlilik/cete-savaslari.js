/* Çete Savaşları — Istanbul nights on the street. The page draws the living city
 * itself (light, traffic, rain, patrols), so this profile paints nothing: it
 * answers cash and health with +/- chips, announces the new day and passes on the
 * talk of the street, always over the city and never on a poster. The talk follows
 * your cash, your heat and the hour. Loaded by the React route, which stops and
 * resumes the layer as the page mounts and unmounts. */
(function () {
  "use strict";
  const C = window.TarikCanlilik;
  if (!C) return;
  const HUD = "header.hud-header";
  const CITY = ".game-shell .cete-alan";
  const profile = {
    id: "cete-savaslari",
    theme: "dark",
    coins: ["nakit"],
    vital: ["can"],
    danger: (c) =>
      Math.max(
        c.m.can != null && c.m.can < 35 ? (35 - c.m.can) / 30 + 0.35 : 0,
        c.m.emniyet != null && c.m.emniyet >= 70 ? 0.7 : c.m.emniyet >= 45 ? 0.3 : 0,
      ),
    thrive: (c) => (c.m.nakit > 20000 ? 0.35 : 0),
    accent: "#c9d4ea",
    bandBelow: [HUD],
    metrics: [
      { sel: HUD + ' [data-cl="cash"]', id: "nakit" },
      { sel: HUD + ' [data-cl="bars"] > div', label: "span", value: "span:last-of-type" },
    ],
    ids: {
      enerji: /enerji|energy|energia/,
      racon: /racon|stamina|kondyc/,
      can: /^(can|health|zdrow)/,
      emniyet: /emniyet|heat|police|policj|presja/,
    },
    downGoodIds: ["emniyet"],
    // These three move with every tick of the clock; a chip each time would only be noise.
    // Neither is the income that trickles in with the clock; what an action brings or costs still shows.
    get quietIds() {
      const hud = document.querySelector(HUD);
      const routine = !!hud && hud.getAttribute("data-cl-rutin") === "true";
      return routine ? ["enerji", "racon", "emniyet", "nakit"] : ["enerji", "racon", "emniyet"];
    },
    turn: {
      sel: HUD,
      attr: "data-cl-day",
      re: /(\d+)/,
      cooldown: 45,
      kicker: { tr: "SOKAKTA YENİ GÜN", en: "A NEW DAY ON THE STREET", pl: "NOWY DZIEŃ NA ULICY" },
      label: { tr: "{n}. GÜN", en: "DAY {n}", pl: "DZIEŃ {n}" },
      sub: (ctx) =>
        ctx.m.emniyet >= 45
          ? {
              tr: "Devriye sık; nakdi kasada tut.",
              en: "Patrols are frequent; keep the cash in the safe.",
              pl: "Patrole są częste; trzymaj gotówkę w sejfie.",
            }
          : {
              tr: "Semt uyanıyor; tezgâhlar açılıyor.",
              en: "The district wakes up; the stalls are opening.",
              pl: "Dzielnica się budzi; otwierają się stragany.",
            },
    },
    read(ctx, $) {
      const hud = $.$(HUD);
      const hour = hud ? Number(hud.getAttribute("data-cl-hour")) : NaN;
      ctx.gameHour = Number.isFinite(hour) ? hour : null;
      ctx.night = ctx.gameHour != null && (ctx.gameHour >= 20 || ctx.gameHour < 6);
      ctx.wet = ctx.turn != null && C.seeded(ctx.turn * 5 + 1) < 0.3;
      ctx.hood = hud ? hud.getAttribute("data-cl-hood") || "" : "";
    },
    pulse: {
      title: { tr: "SOKAKTAN", en: "FROM THE STREET", pl: "Z ULICY" },
      icon: "🌃",
      where: "top-left",
      inside: CITY,
      // One voice at a time, and none while the city is in flight and its signs move. The first
      // steps of a new player stay up for long: the talk goes on beside them.
      quiet: ".cete-haber-yazi:not(.cete-ipucu), .cete-moment, .cete-detay, .cete-igneler[data-ucus]",
      offset: () => {
        const city = document.querySelector(CITY);
        const box = city && city.getBoundingClientRect();
        return box ? { top: Math.round(box.top + 14), left: Math.round(box.left + 14) } : null;
      },
      first: 5,
      every: [16, 30],
      active: (c) => c.turn != null,
      lines: [
        {
          icon: "🛵",
          tr: "Bir motor ara sokaktan çıkıp gaz kesmeden geçti.",
          en: "A motorbike shot out of an alley without slowing.",
          pl: "Motocykl wypadł z bocznej uliczki, nie zwalniając.",
        },
        {
          icon: "🍢",
          tr: "Kokoreççinin önünde gece kuyruğu.",
          en: "A late-night queue at the kokoreç stand.",
          pl: "Nocna kolejka do budki z kokoreç.",
        },
        {
          icon: "🎶",
          tr: "Pavyonun kapısı açıldı; içeriden arabesk taştı.",
          en: "The club door opened; arabesk spilled into the street.",
          pl: "Drzwi klubu się otworzyły; na ulicę wylała się muzyka arabesk.",
        },
        {
          icon: "🚕",
          tr: "Taksici durağın önünde müşteri pazarlığında.",
          en: "A taxi driver haggles with a fare at the rank.",
          pl: "Taksówkarz targuje się z klientem na postoju.",
        },
        {
          icon: "🐕",
          tr: "Sokak köpekleri bekçinin düdüğüne havladı.",
          en: "The street dogs bark at the watchman’s whistle.",
          pl: "Bezpańskie psy szczekają na gwizdek stróża.",
        },
        {
          icon: "📿",
          tr: "Tespihçi tezgâhını topluyor; turist kalmadı.",
          en: "The prayer-bead seller packs up; the tourists are gone.",
          pl: "Sprzedawca paciorków zwija stragan; turyści już poszli.",
        },
        {
          icon: "🚓",
          when: (c) => c.m.emniyet != null && c.m.emniyet >= 45,
          tr: "Sivil ekip köşeyi ikinci kez döndü.",
          en: "An unmarked crew turned the corner a second time.",
          pl: "Nieoznakowana ekipa drugi raz skręciła za róg.",
        },
        {
          icon: "👀",
          when: (c) => c.m.emniyet != null && c.m.emniyet >= 70,
          tr: "Bakkal bile sesini kıstı; semtte gözler üstünde.",
          en: "Even the grocer went quiet; eyes are on you.",
          pl: "Nawet sklepikarz ucichł; wszyscy na ciebie patrzą.",
        },
        {
          icon: "💵",
          when: (c) => c.m.nakit != null && c.m.nakit > 20000,
          tr: "Cebin kabarık; birileri bunu fark etti.",
          en: "Your pockets are fat; someone has noticed.",
          pl: "Masz wypchane kieszenie; ktoś to zauważył.",
        },
        {
          icon: "🪙",
          when: (c) => c.m.nakit != null && c.m.nakit < 300,
          tr: "Cebinde çay parası kaldı; iş lazım.",
          en: "Tea money is all you have left; you need work.",
          pl: "Zostały ci drobne na herbatę; potrzebujesz roboty.",
        },
        {
          icon: "🥱",
          when: (c) => c.m.enerji != null && c.m.enerji <= 3,
          tr: "Ayakta uyuyorsun; bir saat dinlenmek iyi gelir.",
          en: "You’re asleep on your feet; an hour’s rest would help.",
          pl: "Śpisz na stojąco; godzina odpoczynku dobrze by zrobiła.",
        },
        {
          icon: "🩹",
          when: (c) => c.m.can != null && c.m.can < 50,
          tr: "Kaburgaların sızlıyor; klinik uzak değil.",
          en: "Your ribs ache; the clinic isn’t far.",
          pl: "Bolą cię żebra; klinika jest niedaleko.",
        },
        {
          icon: "🌙",
          when: (c) => c.night,
          tr: "Sokak lambası cızırdıyor; köşede bir çakmak yandı.",
          en: "A street lamp crackles; a lighter flares on the corner.",
          pl: "Latarnia trzeszczy; na rogu błysnęła zapalniczka.",
        },
        {
          icon: "☕",
          when: (c) => !c.night,
          tr: "Kahvehanede gazeteler el değiştiriyor.",
          en: "Newspapers change hands in the coffeehouse.",
          pl: "W kawiarni gazety przechodzą z rąk do rąk.",
        },
        {
          icon: "🌧️",
          when: (c) => c.wet && c.night,
          tr: "Yağmur kaldırımları parlattı; neonlar suda titriyor.",
          en: "Rain made the pavements shine; neon trembles in the puddles.",
          pl: "Deszcz wypolerował chodniki; neony drżą w kałużach.",
        },
      ],
    },
  };
  // The route loads this file once; if the player already left the page, keep
  // the profile for the next visit instead of starting on the portal.
  if (/^\/cete-savaslari/.test(window.location.pathname)) C.start(profile);
  else C.prepare(profile);
})();
