// The muhtar's phone: the parts of the desk that live in a pocket. It shows state
// and offers the same commands the desk offers; the rules stay in sim.js.
import { BUILDINGS, NPCS } from "./data.js";
import { economy, VEHICLES, RESALE, TICKET } from "./sim.js";
import { T, budget, button, civic, lira, personCard, tr } from "./presentation.js";
import { escapeHtml as h } from "../next-wave/shared/runtime.js";
import { PLACE_ICONS } from "./village/icons.js";
import { say } from "./village/words.js";

const icon = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;
const PHONE = icon("M8 3h8a2 2 0 012 2v14a2 2 0 01-2 2H8a2 2 0 01-2-2V5a2 2 0 012-2zM10.5 18h3");

const APPS = [
  ["map", ["Harita", "Map", "Mapa"], "M9 4L3 6v14l6-2 6 2 6-2V4l-6 2-6-2zM9 4v14M15 6v14"],
  ["bank", ["Banka", "Bank", "Bank"], "M3 9l9-5 9 5H3zM5 9v9M10 9v9M14 9v9M19 9v9M3 20h18"],
  ["contacts", ["Rehber", "Contacts", "Kontakty"], "M12 12a4 4 0 100-8 4 4 0 000 8zM4 21c0-4 4-6 8-6s8 2 8 6"],
  ["market", ["Araç pazarı", "Vehicles", "Pojazdy"], "M3 7h11v10H3zM14 10h4l3 3v4h-7M7 19a2 2 0 100-4 2 2 0 000 4zM17 19a2 2 0 100-4 2 2 0 000 4z"],
  ["luck", ["Çekiliş", "Draw", "Losowanie"], "M4 8a2 2 0 012-2h12a2 2 0 012 2v2a2 2 0 000 4v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2a2 2 0 000-4V8zM14 6v12"],
  ["album", ["Albüm", "Album", "Album"], "M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4"],
  ["report", ["Ay raporu", "Month report", "Raport"], "M6 3h9l4 4v14H6zM9 11h7M9 15h7"],
  ["view", ["Manzara", "View", "Widok"], "M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7zM12 15a3 3 0 100-6 3 3 0 000 6z"],
];
/** Two of the apps are pages of the desk, and one looks at the village. */
const LEAVES = { album: 'data-screen="history"', report: 'data-screen="report"', view: 'id="town-watch"' };

export const phoneButton = () =>
  `<button type="button" class="tool is-phone" id="phone-open" title="${T("Telefon", "Phone", "Telefon")}">${PHONE}<span>${T("Telefon", "Phone", "Telefon")}</span></button>`;

const map = (s) =>
  `<ul class="phone-list">${BUILDINGS.map((d) => {
    const b = s.buildings.find((b) => b.id === d.id);
    return `<li><button type="button" data-place-card="${d.id}">${PLACE_ICONS[d.id]}<strong>${h(tr(d.name))}</strong><small>${b.open ? `${b.condition}/100` : T("Kapalı", "Closed", "Zamknięte")}</small></button></li>`;
  }).join("")}</ul>`;

const bank = (s) => {
  const e = economy(s);
  return `<dl class="phone-account"><div><dt>${T("Kasa", "Purse", "Kasa")}</dt><dd>${lira(s.budget)} TL</dd></div><div><dt>${T("Borç", "Debt", "Dług")}</dt><dd>${lira(s.debt)} TL</dd></div><div><dt>${T("Aylık faiz", "Monthly interest", "Odsetki miesięczne")}</dt><dd>${lira(e.costs.interest)} TL</dd></div></dl>${budget(s)}`;
};

const market = (s) =>
  `<p class="hint">${h(T(`İkinci el araçlar. Satarken paranın %${RESALE * 100}'i döner, sağladığı fayda da gider.`, `Second-hand vehicles. Selling returns ${RESALE * 100}% of the price and takes the benefit away.`, `Pojazdy z drugiej ręki. Sprzedaż zwraca ${RESALE * 100}% ceny i zabiera korzyść.`))}</p>${VEHICLES.map((v) => {
    const has = s.vehicles?.includes(v.id);
    return `<article class="phone-card"><h3>${h(say(v.name))}${has ? ` <span class="stamp">${T("Köyde", "Owned", "We wsi")}</span>` : ""}</h3><p class="hint">${h(T(`Aylık gider ${lira(v.upkeep)} TL.`, `Runs at ${lira(v.upkeep)} TL a month.`, `Kosztuje ${lira(v.upkeep)} TL miesięcznie.`))}${has ? ` ${h(T(`Satış bedeli ${lira(v.price * RESALE)} TL.`, `Sells for ${lira(v.price * RESALE)} TL.`, `Do sprzedania za ${lira(v.price * RESALE)} TL.`))}` : ""}</p>${button(s, `${has ? "sell" : "buy"}:${v.id}`, has ? T("Sat", "Sell", "Sprzedaj") : T("Satın al", "Buy", "Kup"))}</article>`;
  }).join("")}`;

const luck = (s) =>
  `<p>${h(T(`Ayda bir bilet. 100 biletten 1'i ${lira(TICKET.prizes[0][1])} TL, 15'i ${lira(TICKET.prizes[1][1])} TL kazanır, 84'ü boştur.`, `One ticket a month. Of 100 tickets, 1 wins ${lira(TICKET.prizes[0][1])} TL, 15 win ${lira(TICKET.prizes[1][1])} TL and 84 win nothing.`, `Jeden los na miesiąc. Na 100 losów 1 wygrywa ${lira(TICKET.prizes[0][1])} TL, 15 po ${lira(TICKET.prizes[1][1])} TL, a 84 nic.`))}</p><p class="hint">${T("Uzun vadede kaybettirir. Köy parasıyla oynadığın duyulur ve güven düşer. Oyun parasıdır; gerçek para yoktur.", "Over time it loses money. People hear you gamble village money and trust falls. It is game money; no real money is involved.", "Z czasem traci się pieniądze. Wieś słyszy, że grasz jej pieniędzmi, i ufa mniej. To pieniądze z gry, nie prawdziwe.")}</p>${button(s, "ticket", T("Bilet al", "Buy a ticket", "Kup los"))}`;

const PAGES = {
  map,
  bank,
  contacts: (s) => NPCS.map((d) => personCard(s, d)).join(""),
  market,
  luck,
};

export function phoneHtml(s, app) {
  const open = APPS.find((a) => a[0] === app && PAGES[app]);
  const home = `<div class="phone-apps">${APPS.map(([id, name, d]) => `<button type="button" class="phone-app is-${id}" ${LEAVES[id] || `data-app="${id}"`}><i>${icon(d)}</i><span>${h(say(name))}</span></button>`).join("")}</div>`;
  return `<section class="phone" role="dialog" aria-label="${T("Telefon", "Phone", "Telefon")}"><header>${open ? `<button type="button" data-app="">← ${T("Geri", "Back", "Wstecz")}</button>` : "<span></span>"}<h2>${h(open ? say(open[1]) : s.name)}</h2><button type="button" data-phone-close>${T("Kapat", "Close", "Zamknij")}</button></header><div class="phone-screen">${open ? PAGES[app](s) : home}</div></section>`;
}
