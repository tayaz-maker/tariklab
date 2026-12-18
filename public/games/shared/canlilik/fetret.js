/* FETRET 1402-1413 — only the light touch: the treasury, the army, the divan's
 * strength and the four legitimacy rings answer every change with a small seal
 * of ink (+/-), and the season on the time wheel sets the air: snow in winter,
 * leaves in autumn, blossom in spring, warm dust in summer. FETRET's own season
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
  C.start({
    id: "fetret",
    theme: "parchment",
    accent: "#8a5a14",
    coins: ["hazine"],
    coinTone: "akce",
    vital: ["hanedan", "ulema", "gazi", "halk"],
    danger: (c) => {
      const rings = ["hanedan", "ulema", "gazi", "halk"]
        .map((k) => c.m[k])
        .filter((v) => v != null);
      const low = rings.length ? Math.min(...rings) : 100;
      return low < 20 ? 0.7 : low < 30 ? 0.35 : 0;
    },
    thrive: (c) => {
      const rings = ["hanedan", "ulema", "gazi", "halk"]
        .map((k) => c.m[k])
        .filter((v) => v != null);
      return rings.length && Math.min(...rings) >= 70 ? 0.6 : 0;
    },
    metrics: [
      { sel: ".v2-kaynaklar .v2-kaynak", idAttr: "data-kaynak" },
      { sel: ".v2-mes[data-mesruiyet]", idAttr: "data-mesruiyet" },
    ],
    read(ctx, $) {
      const wheel = $.$(".v2-cark");
      ctx.season = seasonOf(wheel ? wheel.textContent : "");
      ctx.inGame = Boolean($.$(".v2-kaynaklar"));
    },
    ambient: [
      { kind: "snow", count: 26, opacity: 0.9, when: (c) => c.inGame && c.season === "winter" },
      { kind: "leaf", count: 9, opacity: 0.85, when: (c) => c.inGame && c.season === "autumn" },
      {
        kind: "petal",
        count: 10,
        opacity: 0.8,
        color: "rgba(236, 176, 190, 0.85)",
        when: (c) => c.inGame && c.season === "spring",
      },
      {
        kind: "mote",
        count: 14,
        opacity: 0.7,
        color: "rgba(214, 160, 70, 0.75)",
        when: (c) => !c.inGame || c.season === "summer",
      },
      { kind: "flicker", opacity: 0.8, color: "rgba(255, 176, 80, 0.08)" },
    ],
  });
})();
