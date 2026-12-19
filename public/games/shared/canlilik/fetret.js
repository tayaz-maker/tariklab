/* FETRET 1402-1413 — only the light touch: the treasury, the army, the divan's
 * strength and the four legitimacy rings answer every change with a small seal
 * of ink (+/-) rising from the number itself, and the season on the time wheel
 * sets the air over the map: snow in winter, leaves in autumn, blossom in spring,
 * warm dust in summer. The weather stays on the map (it was falling over the
 * decision window and the panels like specks of dirt). FETRET's own season
 * summary, notices and map stay exactly as they are. */
(function () {
  "use strict";
  const C = window.TarikCanlilik;
  if (!C) return;
  const seasonOf = (text) => {
    const t = String(text || "").toLocaleLowerCase("tr");
    if (/kış|winter|zima/.test(t)) return "winter";
    if (/ilkbahar|bahar|spring|wiosn/.test(t)) return "spring";
    if (/yaz\b|summer|lato/.test(t)) return "summer";
    if (/güz|sonbahar|autumn|jesie/.test(t)) return "autumn";
    return "";
  };
  // The weather falls on the map only, under the map's own controls.
  const MAP = '[data-is="harita"] .harita-tuval';
  C.start({
    id: "fetret",
    theme: "parchment",
    accent: "#8a5a14",
    coins: ["hazine"],
    coinTone: "akce",
    vital: ["hanedan", "ulema", "gazi", "halk"],
    // The game ends when the AVERAGE of the four rings stays under 10 for a year
    // (motor/oyunsonu.js, cokusEsigi). One low ring is ordinary play: Süleyman
    // starts with the gazis at 34 and lives near 30, so a "lowest ring under 30"
    // rule kept the whole screen pulsing red for most of his game. The warning
    // follows the real rule: it starts when the average nears the collapse line.
    danger: (c) => {
      const rings = ["hanedan", "ulema", "gazi", "halk"]
        .map((k) => c.m[k])
        .filter((v) => v != null);
      if (rings.length < 4) return 0;
      const mean = rings.reduce((a, b) => a + b, 0) / rings.length;
      return mean < 14 ? 0.7 : mean < 20 ? 0.35 : 0;
    },
    thrive: (c) => {
      const rings = ["hanedan", "ulema", "gazi", "halk"]
        .map((k) => c.m[k])
        .filter((v) => v != null);
      return rings.length && Math.min(...rings) >= 70 ? 0.6 : 0;
    },
    // The chip rises from the number, not from the middle of the whole button
    // (a legitimacy button spans a quarter of the header: its chips floated over
    // unrelated parts of the header).
    metrics: [
      { sel: ".v2-kaynaklar .v2-kaynak:not([hidden])", idAttr: "data-kaynak", value: ".v2-kaynak-deger" },
      { sel: ".v2-mes[data-mesruiyet]", idAttr: "data-mesruiyet", value: ".v2-mes-deger" },
    ],
    read(ctx, $) {
      const wheel = $.$(".v2-cark");
      ctx.season = seasonOf(wheel ? wheel.textContent : "");
      ctx.inGame = Boolean($.$(".v2-kaynaklar"));
    },
    ambient: [
      { kind: "snow", count: 22, opacity: 0.9, region: MAP, inside: true, when: (c) => c.inGame && c.season === "winter" },
      { kind: "leaf", count: 8, opacity: 0.85, region: MAP, inside: true, when: (c) => c.inGame && c.season === "autumn" },
      {
        kind: "petal",
        count: 9,
        region: MAP,
        inside: true,
        opacity: 0.8,
        color: "rgba(236, 176, 190, 0.85)",
        when: (c) => c.inGame && c.season === "spring",
      },
      {
        kind: "mote",
        count: 12,
        region: MAP,
        inside: true,
        opacity: 0.7,
        color: "rgba(214, 160, 70, 0.75)",
        when: (c) => c.inGame && c.season === "summer",
      },
      { kind: "flicker", opacity: 0.8, region: MAP, inside: true, color: "rgba(255, 176, 80, 0.06)" },
    ],
  });
})();
