/* Son Köy Manager. The village draws its own weather, seasons and voices on the
 * stage (public/games/son-kasaba/village), so the shared layer only answers the
 * numbers in the header: what changed drops out of its number, coins fly when the
 * purse fills, and the month button breathes once the crews are booked up. */
(function () {
  "use strict";
  const C = window.TarikCanlilik;
  if (!C) return;
  C.start({
    id: "son-kasaba",
    theme: "dark",
    accent: "#ffcd78",
    coins: ["butce"],
    metrics: [{ sel: ".town-command__metrics > div", label: "dt", value: "dd" }],
    ids: {
      butce: /bütçe|budget|budżet/,
      nufus: /nüfus|people|population|ludno/,
      borc: /borç|debt|dług/,
      kapasite: /kapasite|capacity|praca|zdolno/,
    },
    downGoodIds: ["borc"],
    flatIds: ["kapasite"],
    // The capacity cells beside the number already show what a decision takes.
    quietIds: ["kapasite"],
    breathe: [{ sel: "#town-advance", when: (ctx) => ctx.capacityFull }],
    read(ctx, $) {
      const capacity = $.text($.$(".town-command__metrics .is-capacity dd"));
      const parts = capacity.match(/(\d+)\s*\/\s*(\d+)/);
      ctx.capacityFull = Boolean(parts && Number(parts[1]) >= Number(parts[2]));
    },
  });
})();
