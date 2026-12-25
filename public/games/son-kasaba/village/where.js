// Which building a request belongs to, and who brings it. The rules know requests by
// theme only; on the map every one of them has a door and a face.
import { NPCS } from "../data.js";
import { HOME_OF, HOST_AT } from "./faces.js";
import { LIT_PLACE } from "../komsular.js";

const BY_THEME = {
  road: "fuel",
  health: "clinic",
  school: "school",
  wet: "farms",
  water: "farms",
  social: "cafe",
  reputation: "hall",
  industry: "workshop",
  culture: "heritage",
  supply: "market",
  energy: "hall",
  jobs: "workshop",
  transport: "bus",
  prices: "market",
  rent: "hall",
  debt: "hall",
  enterprise: "workshop",
  agriculture: "farms",
  pollution: "factory",
  retirement: "cafe",
  division: "cafe",
  company: "hall",
  tourism: "hotel",
  late: "hall",
};
const BY_ID = {
  medicine: "pharmacy",
  "mem-nermin-debt": "pharmacy",
  "mine-clinic": "pharmacy",
  "winter-stove": "cafe",
  "school-bus-fee": "bus",
  "school-board": "school",
  "bakery-night": "market",
  "guest-paper": "bus",
  "factory-sale": "factory",
  "factory-shift": "factory",
  "factory-union": "factory",
  "factory-layoff": "factory",
  "youth-bus": "bus",
  "youth-bus-out": "bus",
  "fuel-credit": "fuel",
  "asphalt-detour": "fuel",
  "solar-jobs": "farms",
  "solar-glare": "farms",
  "hotel-staff": "hotel",
  "land-register": "farms",
  "land-cadastre": "farms",
  "returning-class": "school",
  "heritage-tour": "heritage",
};
/** The market belongs to all traders; the coffeehouse owner speaks for them. */
const SPOKESMAN = { market: "fikret" };
const ASKS = { festival: "baran", rent: "zeynep", "company-veto": "levent" };

export const placeOf = (event) => BY_ID[event.id] || LIT_PLACE[event.id] || BY_THEME[event.gate] || "hall";
export const hostOf = (place) => HOST_AT[place] || SPOKESMAN[place] || "orhan";

const firstNames = NPCS.map((n) => [n.id, new RegExp(`(^|[^\\p{L}])${n.name[0].split(" ").pop()}([^\\p{L}]|$)`, "u")]);
const asked = new Map();
/** Somebody named in the request brings it; otherwise whoever works at the place. */
export function askerOf(event) {
  if (!asked.has(event.id)) {
    const named = firstNames.filter(([, name]) => name.test(event.title[0]) || name.test(event.text[0])).map(([id]) => id),
      host = hostOf(placeOf(event));
    asked.set(event.id, ASKS[event.id] || (event.requireNpc ?? (named.includes(host) || !named.length ? host : named[0])));
  }
  return asked.get(event.id);
}
export { HOME_OF };
