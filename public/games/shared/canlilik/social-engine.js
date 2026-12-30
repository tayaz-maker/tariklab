/* SOCIAL ENGINE — Daramcık already lives on its own (people, weather, ferries,
 * the feed). The layer only adds the two things the HUD lacked: the money in
 * your pocket answers every purchase and wage with a +/- chip, and a new day
 * gets a short band when you wake up or midnight passes. */
(function () {
  "use strict";
  const C = window.TarikCanlilik;
  if (!C) return;
  const dayOf = (text) => {
    const p = C.dateParts(text);
    return p ? Math.floor(Date.UTC(p.y, p.m - 1, p.d) / 86400000) : null;
  };
  C.start({
    id: "social-engine",
    theme: "dark",
    accent: "#f2b84b",
    bandTop: 12,
    coins: ["para"],
    danger: (c) => (c.m.para != null && c.m.para < 50 ? 0.4 : 0),
    metrics: [{ sel: "#hud #money", id: "para" }],
    turn: {
      sel: "#hud #date",
      parse: (text) => dayOf(text),
      maxStep: 1,
      cooldown: 20,
      // the player may be in another district by now (KADIKÖY · YENİ GÜN)
      get kicker() {
        const at = document.querySelector("#hud #hud-district"),
          place = at ? at.textContent.trim() : "DARAMCIK";
        return place === "DARAMCIK" || !place
          ? {
              tr: "DARAMCIK’TA YENİ GÜN",
              en: "A NEW DAY IN DARAMCIK",
              pl: "NOWY DZIEŃ W DARAMCIKU",
            }
          : { tr: `${place} · YENİ GÜN`, en: `${place} · A NEW DAY`, pl: `${place} · NOWY DZIEŃ` };
      },
      label: (_value, ctx) =>
        // "19 Nisan 2017 · Çarşamba" breaks after its dot on a phone; the year is on the clock's card
        (ctx && ctx.dateText && ctx.dateText.replace(/ \d{4}(?= ·)/, "")) || { tr: "YENİ GÜN", en: "NEW DAY", pl: "NOWY DZIEŃ" },
      sub: (ctx) => ctx.weatherText || "",
    },
    read(ctx, $) {
      const stamp = $.text($.$("#hud #date"));
      ctx.dateText = stamp.toLocaleUpperCase("tr");
      ctx.weatherText = $.text($.$("#hud #weather"));
    },
  });
})();
