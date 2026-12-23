/* TC SIM: Boardworld — only one job here: when a move changes a number in the
 * top strip, that number answers with a short +/- chip. The weather, the hour and
 * the city live in the 3D table itself (games/tc-sim-boardworld/masa), so this
 * page has no leaves, no speech bubbles and no news box over the interface. */
(function () {
  "use strict";
  const C = window.TarikCanlilik;
  if (!C) return;
  C.start({
    id: "tc-sim-boardworld",
    theme: "dark",
    accent: "#e0a63a",
    metrics: [
      { sel: ".topbar .cash-resource strong", id: "cash" },
      { sel: ".topbar .cash-resource small", id: "bank" },
      { sel: ".topbar .needs .meter", value: "b", idAttr: "data-need" },
    ],
    vital: ["health", "energy", "hunger"],
    downGoodIds: ["stress"],
  });
})();
