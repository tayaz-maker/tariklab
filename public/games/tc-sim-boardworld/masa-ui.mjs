/**
 * The frame around the city table: what the player carries (top strip), what they
 * can do next (the rack) and the four areas. Rendering only; every move is an
 * action the engine offered, every number comes from the current state.
 *
 * Text here is written in all three languages in place, so these parts carry
 * data-localized and the catalogue translator leaves them alone.
 */
import { getLanguage, money, say, translateText as tx } from "./i18n.mjs";
import { faceOf, icon, titleOf, venueIcon, weatherIcon } from "./icons.mjs";
import { needsOf } from "./suggest.mjs";

export { say };
const esc = (value) => String(value ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const MONTHS = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
export const monthOf = (clock) => Math.max(0, MONTHS.indexOf(String(clock.date).split(" ")[1]));
const WEEKDAYS = { Pazartesi: ["Pzt", "Mon", "Pon"], Salı: ["Sal", "Tue", "Wt"], Çarşamba: ["Çar", "Wed", "Śr"], Perşembe: ["Per", "Thu", "Czw"], Cuma: ["Cum", "Fri", "Pt"], Cumartesi: ["Cmt", "Sat", "Sob"], Pazar: ["Paz", "Sun", "Nd"] };
const capital = (text) => { const s = String(text || ""); return s.charAt(0).toLocaleUpperCase(getLanguage() === "tr" ? "tr" : "en") + s.slice(1); };

/** "2 sa 15 dk": short everywhere, never wraps. */
export function span(minutes) {
  const m = Math.max(0, Math.round(minutes || 0)), h = Math.floor(m / 60), rest = m % 60;
  if (!m) return say("Anında", "Instant", "Od razu");
  return [h ? `${h} ${say("sa", "h", "godz.")}` : "", rest ? `${rest} ${say("dk", "min", "min")}` : ""].filter(Boolean).join(" ");
}
export const price = (cost) => (cost > 0 ? money(cost) : cost < 0 ? `+${money(-cost)}` : say("Ücretsiz", "Free", "Bezpłatnie"));

// ---- Top strip ----
const NEEDS = [
  ["health", "health", () => say("Sağlık", "Health", "Zdrowie")],
  ["energy", "energy", () => say("Enerji", "Energy", "Energia")],
  ["hunger", "food", () => say("Tokluk", "Fullness", "Sytość")],
  ["stress", "stress", () => say("Stres", "Stress", "Stres")],
];
export function renderHud({ state, clock, languageControl, embedded, saveStatus = "" }) {
  const [day, month] = String(clock.date).split(" "), night = clock.hour >= 20 || clock.hour < 6;
  // Bills and stories count days from the start, so the running day is always in sight.
  const running = say(`${clock.day}. gün`, `Day ${clock.day}`, `Dzień ${clock.day}`);
  const when = `${tx(clock.weekday)}, ${day} ${tx(month)}, ${running}, ${clock.time}, ${tx(state.world.weather)}`;
  const needs = NEEDS.map(([key, name, label]) => {
    const v = Math.max(0, Math.min(100, Math.round(state.player[key] || 0))), good = key === "stress" ? 100 - v : v;
    return `<span class="meter ${good < 30 ? "is-low" : good < 46 ? "is-thin" : "is-good"}" data-need="${key}">${icon(name)}<span><em>${label()}</em> <b>${v}</b></span><i style="--v:${v / 100}"></i></span>`;
  }).join("");
  const spoken = NEEDS.map(([key, , label]) => `${label()} ${Math.round(state.player[key] || 0)}`).join(", ");
  return `<header class="topbar" data-localized>
    <div class="hud-time"><${embedded ? "span" : "a"} class="game-brand" ${embedded ? "" : `href="/" target="_top" aria-label="${say("TarikLab oyunlarına dön", "Back to TarikLab games", "Wróć do gier TarikLab")}"`}><b>TC</b><span>SIM</span></${embedded ? "span" : "a"}>
      <button class="clock-block" data-tab="plan" aria-label="${esc(when)}. ${say("Ajandayı aç", "Open your schedule", "Otwórz plan")}"><span class="leaf" aria-hidden="true"><i>${esc(tx(month)).slice(0, 3)}</i><b>${esc(day)}</b><em>${esc(say(...(WEEKDAYS[clock.weekday] || [clock.weekday])))}</em></span><span class="clock-text"><strong>${esc(clock.time)}</strong><small>${icon(weatherIcon(state.world.weather, night))}<span>${esc(running)}</span></small></span></button></div>
    <button class="needs" data-tab="life" aria-label="${esc(spoken)}. ${say("Ev ve ihtiyaçları aç", "Open home and needs", "Otwórz dom i potrzeby")}">${needs}</button>
    <div class="top-actions"><div class="cash-resource"><button data-tab="wallet" aria-label="${say("Banka", "Bank", "Bank")} ${esc(money(state.bank))}, ${say("cebinde", "cash", "gotówka")} ${esc(money(state.cash))}. ${say("Cüzdanı aç", "Open wallet", "Otwórz portfel")}"><small>${say("Banka", "Bank", "Bank")} ${money(state.bank)}</small><strong>${money(state.cash)}</strong></button></div>${languageControl}
      <button class="icon-button save-button" data-ui="save" aria-label="${say("Oyunu kaydet", "Save game", "Zapisz grę")}" title="${esc(tx(saveStatus)) || say("Her hamlede kaydedilir", "Saved after every move", "Zapis po każdym ruchu")}">${icon("save")}</button><button class="icon-button" data-ui="menu" aria-label="${say("Oyun menüsü", "Game menu", "Menu gry")}">${icon("menu")}</button></div>
  </header>`;
}

// ---- Areas and their pages ----
export const AREAS = [
  ["dashboard", ["dashboard", "life", "work", "plan", "study", "goals", "projects", "daramcik", "bag"], "person"],
  ["board", ["board", "expansion-world", "stories", "log"], "city"],
  ["people", ["people", "expansion"], "people"],
  ["wallet", ["wallet", "enterprise", "expansion-finance"], "coin"],
];
export const areaOf = (tab) => (AREAS.find(([, ids]) => ids.includes(tab)) || AREAS[0])[0];
export const areaName = (id) => ({ dashboard: say("Hayat", "Life", "Życie"), board: say("Şehir", "City", "Miasto"), people: say("İnsanlar", "People", "Ludzie"), wallet: say("Para", "Money", "Pieniądze") })[id];
export const pageName = (id) => ({
  dashboard: say("Bugün", "Today", "Dzisiaj"), life: say("Ev ve ihtiyaçlar", "Home and needs", "Dom i potrzeby"), work: say("Kariyer", "Career", "Kariera"), plan: say("Ajanda", "Schedule", "Plan"),
  study: say("Gelişim", "Skills", "Rozwój"), goals: say("Hedefler", "Goals", "Cele"), projects: say("Projeler", "Projects", "Projekty"), daramcik: say("Mahalle & Gece", "Neighborhood & Night", "Dzielnica i noc"), bag: say("Çanta", "Bag", "Torba"),
  board: say("Masa", "Table", "Stół"), "expansion-world": say("Kurumlar & şehirler", "Institutions & cities", "Instytucje i miasta"), stories: say("Hikâyeler", "Stories", "Historie"), log: say("Günlük", "Journal", "Dziennik"),
  people: say("Telefon", "Phone", "Telefon"), expansion: say("Nesiller", "Generations", "Pokolenia"), wallet: say("Cüzdan", "Wallet", "Portfel"), enterprise: say("İşletme", "Business", "Firma"), "expansion-finance": say("Mülk & servet", "Property & wealth", "Nieruchomości i majątek"),
})[id] || id;
export function renderNav(tab) {
  const area = areaOf(tab);
  return `<nav class="primary-nav" data-localized aria-label="${say("Ana bölümler", "Main areas", "Główne działy")}">${AREAS.map(([id, , name]) => `<button data-tab="${id}" ${area === id ? 'aria-current="page"' : ""}>${icon(name)}<span>${areaName(id)}</span></button>`).join("")}</nav>`;
}
export function renderPages(tab, badges = {}) {
  const pages = AREAS.find(([id]) => id === areaOf(tab))[1];
  return `<nav class="section-nav" data-localized aria-label="${areaName(areaOf(tab))}">${pages.map((id) => `<button data-tab="${id}" ${tab === id ? 'aria-current="page"' : ""}>${esc(pageName(id))}${badges[id] ? ` <b class="count">${badges[id]}</b>` : ""}</button>`).join("")}</nav>`;
}

// ---- Rack ----
/** One tile: what, then how long and how much. The suit colour tells the kind of move. */
function tile(action, { goal = "", home = "", work = "" } = {}) {
  const to = /^(?:district:)?travel:(.+)$/.exec(action.id)?.[1], errand = to && to === home ? ["home", "red", say("Eve dön", "Go home", "Wróć do domu")] : to && to === work ? ["work", "blue", say("İşe git", "Go to work", "Idź do pracy")] : null;
  const face = errand ? { name: errand[0], suit: errand[1] } : faceOf(action.id), read = titleOf(tx(action.label)), title = errand ? errand[2] : read.title, verb = errand ? read.title : read.verb, facts = [span(action.minutes), action.cost ? price(action.cost) : ""].filter(Boolean);
  const wanted = action.id === goal;
  return `<button class="now-action suit-${face.suit}" data-now-action="${esc(action.id)}" aria-label="${esc([capital(title), verb, ...facts, wanted ? say("hedefinin adımı", "a step of your goal", "krok do celu") : ""].filter(Boolean).join(", "))}">${icon(face.name)}${wanted ? `<i class="goal-mark">${icon("goal")}</i>` : ""}<strong>${esc(capital(title))}</strong><small>${verb ? `<span>${esc(verb)}</span>` : ""}${facts.map((f) => `<span>${esc(f)}</span>`).join("")}</small></button>`;
}
export function warningsOf(state) {
  const need = needsOf(state), out = [];
  if (state.job?.missed > 0) out.push(say(`Vardiya kaçırdın: ${state.job.missed}/3. Üçüncüde iş sözleşmen biter.`, `Missed shifts: ${state.job.missed}/3. A third one ends your contract.`, `Opuszczone zmiany: ${state.job.missed}/3. Trzecia kończy umowę.`));
  if (need.ill) out.push(say("Sağlığın düşük. Hekime git ya da ilaç al.", "Your health is low. See a doctor or get medicine.", "Twoje zdrowie jest słabe. Idź do lekarza albo kup leki."));
  if (need.starving) out.push(say("Açsın. Yemek ye ya da market alışverişi yap.", "You are hungry. Eat or buy groceries.", "Jesteś głodny. Zjedz albo zrób zakupy."));
  if (state.player.energy < 20) out.push(say("Bitkinsin. Uyumazsan vardiyayı kaçırabilirsin.", "You are exhausted. Without sleep you may miss a shift.", "Jesteś wyczerpany. Bez snu możesz opuścić zmianę."));
  if (need.broke) out.push(say("Paran bitmek üzere. Harcamayı kıs ya da bir iş bul.", "You are nearly out of money. Cut spending or find work.", "Kończą ci się pieniądze. Ogranicz wydatki albo znajdź pracę."));
  return out;
}
/** What a move changed, ready for the slip: same icons as the strip on top. */
export function changesOf(before, after) {
  const parts = [], sign = (n) => (n > 0 ? "+" : "−");
  if (after.time !== before.time) parts.push({ icon: "clock", name: () => say("Süre", "Time", "Czas"), text: `+${span(after.time - before.time)}` });
  for (const [key, name, label] of [["cash", "coin", () => say("Nakit", "Cash", "Gotówka")], ["bank", "bank", () => say("Banka", "Bank", "Bank")], ["debt", "log", () => say("Borç", "Debt", "Dług")]]) {
    const d = Math.round((after[key] || 0) - (before[key] || 0));
    if (d) parts.push({ icon: name, name: label, text: `${sign(d)}${money(Math.abs(d))}`, tone: d > 0 === (key !== "debt") ? "is-gain" : "is-loss" });
  }
  for (const [key, name, label] of NEEDS) {
    const d = Math.round((after.player[key] || 0) - (before.player[key] || 0));
    if (d) parts.push({ icon: name, name: label, text: `${sign(d)}${Math.abs(d)}`, tone: d > 0 === (key !== "stress") ? "is-gain" : "is-loss" });
  }
  return parts;
}
export function renderOutcome(outcome) {
  if (!outcome) return "";
  return `<section class="outcome-strip" data-localized aria-label="${say("Son hamlenin sonucu", "Result of your last move", "Wynik ostatniego ruchu")}">${icon("check")}<div><strong>${esc(tx(outcome.message))}</strong> <p>${outcome.parts.length ? outcome.parts.map((p) => `<span class="${p.tone || ""}">${icon(p.icon)}<span class="sr-only">${esc(p.name())} </span>${esc(p.text)}</span>`).join(" ") : esc(tx("Kararın hikâyene kaydedildi."))}</p></div><button class="icon-button" data-ui="dismiss-outcome" aria-label="${say("Sonucu kapat", "Dismiss result", "Zamknij wynik")}">${icon("close")}</button></section>`;
}
export function renderRack({ state, moves, advance, waiting, hour, goal = "", home = "", work = "" }) {
  const phase = hour < 6 ? say("Gece", "Night", "Noc") : hour < 12 ? say("Sabah", "Morning", "Rano") : hour < 17 ? say("Öğleden sonra", "Afternoon", "Popołudnie") : hour < 22 ? say("Akşam", "Evening", "Wieczór") : say("Gece", "Night", "Noc");
  const warnings = warningsOf(state).slice(0, 2);
  const tiles = moves.length ? moves.map((a) => tile(a, { goal, home, work })).join("") : `<p class="rack-empty">${say("Şu an acelesi olan bir şey yok. Haritadan bir yere git ya da zamanı ilerlet.", "Nothing is pressing. Go somewhere on the map or move time on.", "Nic nie nagli. Wybierz miejsce na mapie albo przesuń czas.")}</p>`;
  const go = waiting
    ? `<button class="advance is-waiting" data-tab="stories">${icon("story")}<strong>${say("Karar ver", "Decide", "Zdecyduj")}</strong><small>${say(`${waiting} konu bekliyor`, `${waiting} waiting`, `Czeka: ${waiting}`)}</small></button>`
    : advance
      ? `<button class="advance" data-now-action="${esc(advance.id)}">${icon(advance.id === "sleep" ? "bed" : "next")}<strong>${advance.id === "sleep" ? say("Uyu", "Sleep", "Śpij") : say("İlerle", "Advance", "Dalej")}</strong><small>${advance.id === "sleep" ? say("yeni güne", "to a new day", "do nowego dnia") : advance.id === "calendar:next" ? say("sıradaki ana", "to the next event", "do ważnej chwili") : span(advance.minutes)}</small></button>`
      : "";
  return `<section class="now-panel rack" data-localized aria-label="${say("Şimdi ne yapmalı?", "What now?", "Co teraz?")} ${phase}">${warnings.length ? `<ul class="now-warnings" aria-label="${say("Dikkat", "Watch out", "Uwaga")}">${warnings.map((w) => `<li>${icon("warn")}<span>${esc(w)}</span></li>`).join("")}</ul>` : ""}<div class="now-actions">${tiles}</div>${go}</section>`;
}

// ---- The table itself ----
const shortVenue = (name) => capital(String(name).split(" · ").at(-1));
export function travelTo(actions, selected, place) {
  return selected.cityId !== place.cityId
    ? actions.find((a) => a.id === `world:move:${selected.cityId}`)
    : actions.find((a) => a.id === `district:travel:${selected.id}` || a.id === `travel:${selected.id}`);
}
/** City tabs and district list; used by the table's drawer and by the city guide. */
export function renderDistrictList({ districts, place, selected, actions, regions }) {
  const group = districts.filter((d) => d.cityId === selected.cityId);
  const cities = Object.entries(regions).map(([id, { name }]) => `<button data-world-district="${esc((id === place.cityId ? districts.find((d) => d.id === place.districtId) : districts.find((d) => d.cityId === id)).id)}" ${id === selected.cityId ? 'aria-current="true"' : ""}>${esc(name)}</button>`).join("");
  const nodes = group.map((d) => {
    const go = d.id === place.districtId ? null : travelTo(actions, d, place);
    return `<button data-world-district="${esc(d.id)}" class="world-node${d.id === selected.id ? " selected" : ""}${d.id === place.districtId ? " here" : ""}" aria-pressed="${d.id === selected.id}"><span>${esc(d.name)}</span><small>${d.id === place.districtId ? say("Buradasın", "You are here", "Jesteś tutaj") : go && d.cityId === place.cityId ? span(go.minutes) : ""}</small></button>`;
  }).join("");
  return `<nav class="world-cities" aria-label="${say("Şehir seç", "Select city", "Wybierz miasto")}">${cities}</nav><div class="world-nodes">${nodes}</div>`;
}
export function renderTools({ list, badges, pickerOpen }) {
  const pages = AREAS[1][1].slice(1), waiting = badges.stories || 0;
  return `<div class="table-tools" data-localized><details class="district-picker" data-fold="picker" ${pickerOpen ? "open" : ""}><summary>${icon("list")}<span>${say("İlçeler", "Districts", "Dzielnice")}</span></summary><div class="picker-body">${list}</div></details>
    <details class="city-menu" data-fold="city-menu"><summary>${icon("log")}<span>${say("Şehir", "City", "Miasto")}</span>${waiting ? `<b class="count">${waiting}</b>` : ""}</summary><nav class="section-nav" aria-label="${areaName("board")}">${pages.map((id) => `<button data-tab="${id}">${esc(pageName(id))}${badges[id] ? ` <b class="count">${badges[id]}</b>` : ""}</button>`).join("")}<button class="secondary" data-intent-open aria-expanded="false">${icon("search")}${say("Hamle ara", "Find a move", "Znajdź ruch")}</button></nav></details>
    <button class="tool" data-table="here" aria-label="${say("Bulunduğum yeri göster", "Show where I am", "Pokaż, gdzie jestem")}">${icon("target")}</button><button class="tool wide-only" data-table="in" aria-label="${say("Yakınlaştır", "Zoom in", "Przybliż")}">${icon("plus")}</button><button class="tool wide-only" data-table="out" aria-label="${say("Uzaklaştır", "Zoom out", "Oddal")}">${icon("minus")}</button></div>`;
}
/** The card of the district under the finger: where it is, its places and what can be done there. */
export function renderPlace({ view, actions, selected, neighborhoodName, localize, actionCard, exclude = new Set(), tall = false }) {
  const { place, districts, neighborhoods } = view.districts, local = selected.id === place.districtId;
  const here = districts.find((d) => d.id === place.districtId), venue = here?.venues.find((v) => v.id === place.venueId), area = neighborhoods.find((n) => n.id === place.neighborhoodId);
  const travel = local ? null : travelTo(actions, selected, place), lang = getLanguage();
  const venues = selected.venues.map((v) => {
    const name = shortVenue(localize(v.name, lang)), visit = local && actions.find((a) => /^(district:)?visit:/.test(a.id) && a.id.endsWith(v.id) && (a.id === `visit:${v.id}` || a.id === `district:visit:${v.id}`));
    if (local && place.venueId === v.id) return `<li class="venue is-here" aria-current="location">${icon(venueIcon(v.kind))}<strong>${esc(name)}</strong><small>${say("Buradasın", "You are here", "Jesteś tutaj")}</small></li>`;
    if (visit && !visit.disabled) return `<li class="venue"><button data-action="${esc(visit.id)}" data-focus="action:${esc(visit.id)}">${icon(venueIcon(v.kind))}<strong>${esc(name)}</strong><small>${span(visit.minutes)}${visit.cost > 0 ? `, ${money(visit.cost)}` : ""}</small></button></li>`;
    return `<li class="venue is-shut">${icon(venueIcon(v.kind))}<strong>${esc(name)}</strong><small>${!visit ? "" : /kapalı|closed|zamknięt/i.test(visit.reason || "") ? say("Şimdi kapalı", "Closed now", "Teraz zamknięte") : esc(tx(localize(visit.reason || "", lang)))}</small></li>`;
  }).join("");
  const rank = (a) => (/(apply|shift)$/.test(a.id) ? 0 : /meet:/.test(a.id) ? 1 : /^world:/.test(a.id) ? 2 : 3);
  const doable = local ? actions.filter((a) => !a.disabled && (/^district:(?!travel|visit)/.test(a.id) || ["world:meal", "world:rest"].includes(a.id)) && !exclude.has(a.id)).sort((a, b) => rank(a) - rank(b)) : [];
  const first = doable.slice(0, 2), rest = doable.slice(2), sim = selected.simulation;
  const where = [here?.name, area && !area.fictional ? neighborhoodName(area) : "", venue ? shortVenue(localize(venue.name, lang)) : ""].filter(Boolean).join(", ");
  return `<aside class="world-inspector place-card${tall ? " is-tall" : ""}" data-localized data-place="${esc(selected.id)}"><h3 class="plate${local ? " is-here" : ""}">${esc(selected.name)}</h3><button class="card-toggle" data-ui="card" aria-expanded="${tall}" aria-label="${tall ? say("Kartı küçült", "Make the card smaller", "Zmniejsz kartę") : say("Burada ne yapılır?", "What can be done here?", "Co można tu zrobić?")}">${icon("down")}</button><p class="rail-location">${local ? `${say("Buradasın", "You are here", "Jesteś tutaj")}${venue ? `: ${esc(shortVenue(localize(venue.name, lang)))}` : ""}` : `${say("Şu an", "Currently", "Obecnie")}: ${esc(where)}`}</p>${sim ? `<p class="place-facts"><span>${say("İş olanakları", "Job openings", "Oferty pracy")} <b>${sim.jobOpenings}</b></span> <span>${say("Yemek stoğu", "Meal stock", "Zapas posiłków")} <b>${sim.foodStock}</b></span></p>` : ""}
    ${travel ? `<article class="action-card go-card${travel.disabled ? " unavailable" : ""}"><button class="primary" data-action="${esc(travel.id)}" data-focus="action:${esc(travel.id)}" ${travel.disabled ? "disabled" : ""}>${icon("route")}<strong>${selected.cityId === place.cityId ? say("Git", "Go", "Jedź") : esc(`${{ istanbul: "İstanbul", ankara: "Ankara", izmir: "İzmir" }[selected.cityId]}`)}</strong><small><span class="action-time">${span(travel.minutes)}</span> <span class="action-cost">${price(travel.cost)}</span></small></button>${travel.disabled ? `<p class="action-reason">${esc(tx(localize(travel.reason || "", lang)))}</p>` : selected.cityId === place.cityId ? "" : `<p class="tiny">${say("Önce şehir merkezine gidersin, sonra ilçeni seçersin.", "You arrive at the city hub first, then pick your district.", "Najpierw dotrzesz do centrum miasta, potem wybierzesz dzielnicę.")}</p>`}</article>` : ""}
    <ul class="venues">${venues}</ul>${first.length ? `<div class="place-moves is-more">${first.map((a) => actionCard(a, true)).join("")}</div>` : ""}
    ${rest.length ? `<details class="place-more is-more" data-fold="place-more"><summary>${say("Burada başka ne yapılır", "More to do here", "Co jeszcze tu zrobić")} <b class="count">${rest.length}</b></summary><div class="action-grid">${rest.map((a) => actionCard(a, true)).join("")}</div></details>` : ""}
    ${sim ? `<details class="place-more is-more" data-fold="place-sim"><summary>${say("Semt göstergeleri", "District indicators", "Wskaźniki dzielnicy")}</summary><dl class="facts"><div><dt>${say("Talep", "Demand", "Popyt")}</dt><dd>${sim.demand}</dd></div><div><dt>${say("Kira baskısı", "Rent pressure", "Presja czynszowa")}</dt><dd>${sim.rentPressure}</dd></div><div><dt>${say("Güvenlik", "Security", "Bezpieczeństwo")}</dt><dd>${sim.security}</dd></div><div><dt>${say("Etki", "Influence", "Wpływy")}</dt><dd>${sim.influence}</dd></div><div><dt>${say("Malzeme stoğu", "Material stock", "Zapas materiałów")}</dt><dd>${sim.materialStock}</dd></div><div><dt>${say("Hizmet gecikmesi", "Service delay", "Opóźnienie usług")}</dt><dd>${sim.serviceDelay} ${say("dk", "min", "min")}</dd></div></dl><p class="tiny">${say("Talep ve kirada 100, şehrin başlangıç düzeyidir.", "For demand and rent, 100 is where the city started.", "Dla popytu i czynszu 100 to poziom początkowy miasta.")}</p></details>` : ""}</aside>`;
}
