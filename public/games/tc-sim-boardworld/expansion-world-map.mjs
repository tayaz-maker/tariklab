import { neighborhoodName as localizedNeighborhood } from "./expansion-geography.mjs";
import { REGIONS } from "./expansion-world.mjs";
import { renderDistrictList, travelTo } from "./masa-ui.mjs";

// The city as a list: every district, its neighborhoods and places. The drawn map is
// the table behind the page (masa-scene.mjs). Choosing a district here or there only
// changes what is shown; travel always goes through the simulation's own actions.

export function areaLabel(n, language) {
  const l = (tr, en, pl) => ({ tr, en, pl })[language] || tr;
  if (!n.fictional) return n.name;
  return n.en ? `${localizedNeighborhood(n, language)} ${l("(kurgusal)", "(fictional)", "(fikcyjna)")}` : l("Oyun mahallesi (kurgusal)", "Game neighborhood (fictional)", "Dzielnica gry (fikcyjna)");
}

export function renderWorldMap({ view, actions, actionCard, esc, language, selectedDistrict, localize }) {
  const l = (tr, en, pl) => ({ tr, en, pl })[language] || tr;
  const { place, districts, neighborhoods } = view.districts;
  const here = districts.find((d) => d.id === place.districtId), selected = districts.find((d) => d.id === selectedDistrict) || here;
  const local = selected.id === place.districtId, travel = local ? null : travelTo(actions, selected, place);
  const visits = local ? actions.filter((a) => /^(district:)?visit:/.test(a.id) && selected.venues.some((v) => a.id.endsWith(v.id))) : [];
  const currentVenue = here?.venues.find((v) => v.id === place.venueId), currentArea = neighborhoods.find((n) => n.id === place.neighborhoodId);
  const places = neighborhoods.filter((n) => n.districtId === selected.id).map((n) => {
    const venues = selected.venues.filter((v) => v.neighborhoodId === n.id);
    if (!venues.length) return "";
    return `<section><h5>${esc(areaLabel(n, language))}</h5><ul>${venues.map((v) => {
      const visit = visits.find((a) => a.id.endsWith(v.id)), standing = local && place.venueId === v.id;
      return `<li>${visit ? actionCard(visit, true) : `<strong>${esc(localize(v.name, language))}</strong>${standing ? ` <em>${l("Buradasın", "You are here", "Jesteś tutaj")}</em>` : ""}`}</li>`;
    }).join("")}</ul></section>`;
  }).join("");
  return `<section class="world-map" aria-label="${l("Şehir rehberi", "City guide", "Przewodnik po mieście")}"><div class="world-network" aria-label="${esc(REGIONS[selected.cityId].name)}">${renderDistrictList({ districts, place, selected, actions, regions: REGIONS })}</div><aside class="world-inspector"><p class="rail-location">${l("Şu an", "Currently", "Obecnie")}: ${esc(here?.name || "")}${currentArea ? ` · ${esc(areaLabel(currentArea, language))}` : ""}${currentVenue ? ` · ${esc(localize(currentVenue.name, language))}` : ""}</p><div class="map-chosen"><h3 class="plate${local ? " is-here" : ""}">${esc(selected.name)}</h3><button class="secondary" data-tab="board">${l("Haritada göster", "Show on the map", "Pokaż na mapie")}</button></div>${travel ? `${selected.cityId !== place.cityId ? `<p>${l("Önce şehir merkezine yolculuk et; ardından ilçeni seç.", "Travel to the city hub first, then select your district.", "Najpierw podróżuj do centrum miasta, a potem wybierz dzielnicę.")}</p>` : ""}${actionCard(travel, true)}` : ""}<h4>${l("Mahalleler ve mekânlar", "Neighborhoods and places", "Okolice i miejsca")}</h4>${places}</aside></section>`;
}
