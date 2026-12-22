/* FETRET 1402-1413 — only the light touch: the treasury, the army, the divan's
 * strength and the four legitimacy rings answer every change with a small seal
 * of ink (+/-) rising from the number itself. Nothing falls or drifts over the
 * page. FETRET's own season summary, notices and map stay exactly as they are. */
(function () {
  "use strict";
  const C = window.TarikCanlilik;
  if (!C) return;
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
      ctx.inGame = Boolean($.$(".v2-kaynaklar"));
    },
    // No weather over the map: leaves, petals, snow and dust read as dirt on a strategy map (owner's call, 22 Dec 2026).
    // The map moves with the game itself: marching armies, sieges, conquests (arayuz/harita-tuval.js, live layer).
    ambient: [],
  });
})();
