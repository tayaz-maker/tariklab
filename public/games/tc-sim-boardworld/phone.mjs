/**
 * The phone: everything of a life that is not done with the body. Its home screen names what waits and holds
 * one icon for each app; an app is an ordinary page with a way back. Rendering only: every move is an action
 * the engine offered, and none is offered here that the page it came from did not have.
 */
import { say, translateText as tx } from "./i18n.mjs";
import { icon } from "./icons.mjs";
import { pageName } from "./masa-ui.mjs";

const esc = (value) => String(value ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

/** Four by four: ways and people, money, days and nights, papers. [page, icon, colour] */
export const APPS = [
  ["expansion-world", "map", "green"], ["rides", "route", "blue"], ["people", "contact", "yellow"], ["stories", "story", "red"],
  ["wallet", "bank", "blue"], ["invest", "growth", "green"], ["shop", "basket", "red"], ["expansion-finance", "key", "yellow"],
  ["plan", "calendar", "red"], ["gamble", "dice", "green"], ["night", "night", "black"], ["daramcik", "tree", "blue"],
  ["civic", "office", "black"], ["log", "log", "yellow"], ["search", "search", "blue"],
];
const appOf = (id) => APPS.find(([page]) => page === id);

/** Above every app: one step back, the name of the app, and the way to the map. */
export function renderPhoneBar(tab, clock) {
  const app = appOf(tab), [day, month] = String(clock.date).split(" "), close = `<button class="icon-button sheet-close" data-tab="board" aria-label="${tab === "watch" ? say("Haritaya dön", "Back to the map", "Wróć do mapy") : say("Telefonu kapat", "Put the phone away", "Schowaj telefon")}">${icon("close")}</button>`;
  if (tab === "watch") return `<div class="sheet-bar phone-bar" data-localized><p class="phone-title" aria-hidden="true">${icon("watch")}${say("Akıllı saat", "Smart watch", "Zegarek")}</p>${close}</div>`;
  return `<div class="sheet-bar phone-bar" data-localized>${app
    ? `<button class="phone-back" data-tab="phone" aria-label="${say("Telefonun ana ekranı", "Home screen of the phone", "Ekran główny telefonu")}">${icon("back")}</button><p class="phone-title app-${app[2]}" aria-hidden="true"><i>${icon(app[1])}</i>${esc(pageName(tab))}</p>`
    : `<p class="phone-title">${esc(tx(clock.weekday))}, ${esc(day)} ${esc(tx(month))}</p>`}${close}</div>`;
}

/** notices: [{ tab, icon, title, note, urgent }], most pressing first. badges: how many things wait in an app. */
export function renderPhoneHome({ notices, badges = {} }) {
  const rows = notices.slice(0, 3).map((n) => `<li><button class="phone-notice${n.urgent ? " is-urgent" : ""}" data-tab="${esc(n.tab)}">${icon(n.icon)}<span><strong>${esc(n.title)}</strong>${n.note ? `<small>${esc(n.note)}</small>` : ""}</span></button></li>`).join("");
  const tile = (attributes, name, colour, label, count = 0) => `<li><button class="phone-app" ${attributes}><i class="app-${colour}">${icon(name)}</i><span>${esc(label)}</span>${count ? `<b class="count">${count}<span class="sr-only"> ${say("yeni", "new", "nowe")}</span></b>` : ""}</button></li>`;
  return `<section class="phone-home" data-localized><h2 tabindex="-1" id="panel-heading" class="sr-only">${esc(pageName("phone"))}</h2>
    <ul class="phone-notices" aria-label="${say("Bildirimler", "Notifications", "Powiadomienia")}">${rows || `<li><p class="phone-quiet">${say("Yeni bildirim yok.", "No new notifications.", "Brak nowych powiadomień.")}</p></li>`}</ul>
    <ul class="phone-apps" aria-label="${say("Uygulamalar", "Apps", "Aplikacje")}">${APPS.map(([id, name, colour]) => tile(`data-tab="${id}"`, name, colour, pageName(id), badges[id])).join("")}${tile('data-ui="menu"', "gear", "black", say("Ayarlar", "Settings", "Ustawienia"))}</ul></section>`;
}

const grid = (list, card) => `<div class="action-grid">${list.map((a) => card(a)).join("")}</div>`;
const group = (title, list, card) => (list.length ? `<section class="needs-action-group"><h3 data-localized>${esc(title)}</h3>${grid(list, card)}</section>` : "");
const fold = (key, title, list, card) => (list.length ? `<details class="reference" data-fold="${key}"><summary data-localized>${esc(title)} <b class="count">${list.length}</b></summary>${grid(list, card)}</details>` : "");
const link = (page, name, title, note) => `<button class="link-row" data-tab="${page}" data-localized>${icon(name)}<span><strong>${esc(title)}</strong><small>${esc(note)}</small></span></button>`;
const byTime = (a, b) => Number(a.disabled) - Number(b.disabled) || a.minutes - b.minutes;

/** Every way of getting somewhere, nearest first. The map shows where a place is; this list shows what the trip takes. */
export function renderRides({ actions, card, header, counters, here }) {
  const of = (test) => actions.filter((a) => test.test(a.id)).sort(byTime);
  const city = of(/^(district:)?travel:/), near = city.slice(0, 5), far = city.slice(5), away = of(/^world:move:/);
  // Straight to a place in another district: the district's own places are on its card and on the map.
  const doors = of(/^visit:/).filter((a) => a.destination && a.destination !== here);
  return `${header}${group(say("Şehir içi", "Around the city", "Po mieście"), near, card)}${fold("rides-far", say("Daha uzak ilçeler", "Districts further away", "Dalsze dzielnice"), far, card)}${fold("rides-free", say("Ücretsiz yollar", "Ways that cost nothing", "Darmowe trasy"), of(/^walk:/), card)}${fold("rides-doors", say("Doğrudan bir mekâna", "Straight to a place", "Prosto do miejsca"), doors, card)}${counters(["tramvay"])}${group(say("Başka bir şehir", "Another city", "Inne miasto"), away, card)}`;
}

/** Buying and selling. Homes, money and shares have apps of their own and are named at the end. */
export function renderShop({ actions, card, header, counters }) {
  const buy = actions.filter((a) => /^buy:/.test(a.id)), daily = /^buy:(groceries|snack|medicine)$/;
  return `${header}${group(say("Market", "Groceries", "Codzienne zakupy"), buy.filter((a) => daily.test(a.id)), card)}${group(say("Eşya ve hediye", "Things and gifts", "Rzeczy i prezenty"), buy.filter((a) => !daily.test(a.id)), card)}${group(say("Evin için", "For your home", "Do domu"), actions.filter((a) => /^household:buy:/.test(a.id)), card)}<section class="daramcik-group"><h3 data-localized>${say("Mahalle esnafı", "Shops of the neighborhood", "Sklepy w okolicy")}</h3>${counters(["carsi", "pazar", "tekel", "eczane", "soba"])}</section><section class="needs-action-group"><h3 data-localized>${say("Al, sat, kirala", "Buy, sell, rent", "Kup, sprzedaj, wynajmij")}</h3>${link("expansion-finance", "key", pageName("expansion-finance"), say("Ev al, sat, kirala", "Homes to buy, sell or rent", "Mieszkania: kupno, sprzedaż, najem"))}${link("invest", "growth", pageName("invest"), say("Döviz, altın ve hisse", "Currency, gold and shares", "Waluty, złoto i akcje"))}</section>`;
}

/** Petitions of e-Vatandaş: moves of the engine that settle a debt with the landlord or the bank. */
const PETITION = /^(arrears:pay|repay:all|finance:debt-plan)$/;
/** The papers of a life, always read from it. `now` holds what the page already knows in the player's language. */
export function papersOf(state, now) {
  const money = now.money, shifts = Object.values(state.deep?.career?.experience || {}).reduce((sum, n) => sum + n, 0), late = (state.housing.arrears || 0) + (now.familyArrears || 0), debt = state.debt || 0, wanted = now.record || 0;
  return [
    { id: "nufus", tab: "expansion", icon: "contact", name: say("Nüfus kaydı", "Civil record", "Akta stanu cywilnego"), note: [now.age ? say(`${now.age} yaşında`, `Aged ${now.age}`, `Wiek ${now.age}`) : "", now.city].filter(Boolean).join(", "), end: now.partner ? say("evli", "married", "w małżeństwie") : say("bekâr", "single", "stan wolny") },
    { id: "calisma", tab: "work", icon: "work", name: say("Çalışma dökümü", "Work record", "Historia zatrudnienia"), note: now.job || say("Kayıtlı işin yok", "No registered job", "Brak zarejestrowanej pracy"), end: say(`${shifts} vardiya`, shifts === 1 ? "1 shift" : `${shifts} shifts`, `Zmiany: ${shifts}`) },
    { id: "diploma", tab: "study", icon: "school", name: say("Mezuniyet belgesi", "Diploma", "Dyplom"), note: now.education, end: now.certificates ? say(`${now.certificates} sertifika`, now.certificates === 1 ? "1 certificate" : `${now.certificates} certificates`, `Certyfikaty: ${now.certificates}`) : "" },
    { id: "adres", tab: "expansion-finance", icon: "home", name: say("Adres ve tapu", "Address and deeds", "Adres i własność"), note: now.home, end: now.deeds ? say(`${now.deeds} tapu`, now.deeds === 1 ? "1 deed" : `${now.deeds} deeds`, `Akty: ${now.deeds}`) : say("tapu yok", "no deeds", "brak aktów") },
    { id: "borc", tab: "wallet", icon: "bank", bad: late > 0, name: say("Borç ve icra", "Debts and enforcement", "Długi i egzekucja"), note: late ? say("Gecikmiş ödemen var", "You have an overdue payment", "Masz zaległość") : debt ? say("Vadesi gelmemiş borcun var", "You have a debt that is not overdue", "Masz dług przed terminem") : say("Açık dosya yok", "No open file", "Brak otwartych spraw"), end: late || debt ? money(late || debt) : "" },
    { id: "sicil", tab: "log", icon: "office", bad: wanted > 0, name: say("Adli sicil", "Criminal record", "Rejestr karny"), note: wanted ? say("İşveren bunu görür", "Employers see this", "Pracodawcy to widzą") : say("Kaydın temiz", "Your record is clean", "Czysta kartoteka"), end: wanted ? say(`${wanted} kayıt`, wanted === 1 ? "1 entry" : `${wanted} entries`, `Wpisy: ${wanted}`) : "" },
  ];
}
/** e-Vatandaş: a made-up public service, with no sign-in and nothing to type. Papers, petitions, then the offices themselves. */
export function renderCitizen({ state, now, actions, card, header, offices }) {
  const papers = papersOf(state, now), bad = papers.filter((p) => p.bad).length;
  return `${header}<section class="papers" data-localized><p class="papers-word">${bad ? say(`Bakman gereken ${bad} kayıt var.`, bad === 1 ? "One entry needs your attention." : `${bad} entries need your attention.`, `Wpisy wymagające uwagi: ${bad}.`) : say("Kuyruk yok, sıra no yok. Kayıtların temiz.", "No queue, no ticket. Your records are in order.", "Bez kolejki i numerka. Wszystko w porządku.")}</p>
    <h3>${say("Belgelerin", "Your papers", "Twoje dokumenty")}</h3><ul>${papers.map((p) => `<li><button class="link-row paper${p.bad ? " is-bad" : ""}" data-paper="${p.id}" data-tab="${p.tab}">${icon(p.icon)}<span><strong>${esc(p.name)}</strong><small>${esc(p.note)}</small></span>${p.end ? `<b>${esc(p.end)}</b>` : ""}</button></li>`).join("")}</ul></section>
    ${group(say("Dilekçeler", "Petitions", "Wnioski"), actions.filter((a) => PETITION.test(a.id) && !a.disabled), card)}${offices}`;
}
