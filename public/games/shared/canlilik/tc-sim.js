/* TC SIM — only one job here: when a move changes a number the page already
 * shows, that number answers with a short +/- chip. The season, the hour, the
 * city and the people live in the 3D room itself (games/tc-sim/oda), so this
 * page has no weather, no street voices and no news box over the interface. */
(function () {
  "use strict";
  const C = window.TarikCanlilik;
  if (!C) return;
  C.start({
    id: "tc-sim",
    theme: "light",
    accent: "#c8161d",
    metrics: [
      { sel: ".life-status > div:nth-child(2) dd", id: "kasa" },
      { sel: '.beden [data-olcu="enerji"]', id: "enerji" },
      { sel: '.beden [data-olcu="stres"]', id: "stres" },
      { sel: '.beden [data-olcu="saglik"]', id: "saglik" },
    ],
    vital: ["enerji", "saglik"],
    downGoodIds: ["stres"],
  });
})();
