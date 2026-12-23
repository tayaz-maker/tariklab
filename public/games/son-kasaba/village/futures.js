// Two futures of the same village for the first screen. Nothing is invented: both are
// played with the real rules, once by nobody and once by somebody who keeps repairing.
import { actionInfo, advanceTown, applyTownAction, createTown } from "../sim.js";

const REPAIRS = ["school", "clinic", "pharmacy", "fuel", "bus", "cafe", "market"];
function care(s) {
  const m = s.metrics,
    worn = REPAIRS.filter((id) => s.buildings.find((b) => b.id === id).condition < 60);
  return [
    s.month < 6 ? "civic:loan" : "",
    m.road < 60 ? "civic:road" : "",
    m.water < 60 ? "civic:water" : "",
    m.energy < 55 ? "civic:energy" : "",
    ...worn.map((id) => `repair:${id}`),
    ...s.events.filter((e) => e.status === "open").map((e) => `event:${e.id}:act`),
    "civic:support",
    "civic:housing",
    "civic:festival",
  ].filter(Boolean);
}
function play(plan) {
  const s = createTown();
  while (!s.ended) {
    for (const command of plan(s)) if (!actionInfo(s, command).reason) applyTownAction(s, command);
    advanceTown(s);
  }
  return s.album.map((page) => page.r);
}
let runs = null;
/** Played once per visit; takes a few hundredths of a second. */
export const futures = () =>
  (runs ??= [
    { id: "nobody", title: ["Kimse kalmazsa", "If nobody stays", "Jeśli nikt nie zostanie"], pages: play(() => []) },
    { id: "you", title: ["Sen kalırsan", "If you stay", "Jeśli zostaniesz"], pages: play(care) },
  ]);
