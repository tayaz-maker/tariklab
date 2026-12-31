// The muhtar's phone: the parts of the desk that live in a pocket. It shows state
// and offers the same commands the desk offers; the rules stay in sim.js.
import { BUILDINGS, EVENTS, NPCS } from "./data.js";
import { economy, population, VEHICLES, RESALE, TICKET } from "./sim.js";
import { T, askerOf, budget, button, civic, effects, lira, neighbourCard, neighbourFaces, neighbours, openRequests, personCard, portrait, tr } from "./presentation.js";
import { escapeHtml as h } from "../next-wave/shared/runtime.js";
import { PLACE_ICONS } from "./village/icons.js";
import { monthName, say } from "./village/words.js";
import { PLACES, ROADS, STREAM } from "./village/plan.js";

const icon = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;
const PHONE = icon("M8 3h8a2 2 0 012 2v14a2 2 0 01-2 2H8a2 2 0 01-2-2V5a2 2 0 012-2zM10.5 18h3");
const BACK = icon("M15 5l-7 7 7 7");
const CLOSE = icon("M6 6l12 12M18 6L6 18");
const NEXT = icon("M9 5l7 7-7 7");

const APPS = [
  ["messages", ["Mesajlar", "Messages", "Wiadomości"], "M4 5h16v11H10l-5 4v-4H4zM8 9h8M8 12h5"],
  ["contacts", ["Rehber", "Contacts", "Kontakty"], "M12 12a4 4 0 100-8 4 4 0 000 8zM4 21c0-4 4-6 8-6s8 2 8 6"],
  ["map", ["Harita", "Map", "Mapa"], "M9 4L3 6v14l6-2 6 2 6-2V4l-6 2-6-2zM9 4v14M15 6v14"],
  ["bank", ["Banka", "Bank", "Bank"], "M3 9l9-5 9 5H3zM5 9v9M10 9v9M14 9v9M19 9v9M3 20h18"],
  ["market", ["Araç pazarı", "Vehicles", "Pojazdy"], "M3 7h11v10H3zM14 10h4l3 3v4h-7M7 19a2 2 0 100-4 2 2 0 000 4zM17 19a2 2 0 100-4 2 2 0 000 4z"],
  ["citizen", ["e-Vatandaş", "e-Citizen", "e-Obywatel"], "M6 3h8l4 4v14H6zM14 3v4h4M9 11h6M9 14h3M13.5 18.5l1.5 1.5 3-3.500"],
  ["luck", ["Çekiliş", "Draw", "Losowanie"], "M4 8a2 2 0 012-2h12a2 2 0 012 2v2a2 2 0 000 4v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2a2 2 0 000-4V8zM14 6v12"],
  ["album", ["Albüm", "Album", "Album"], "M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4"],
  ["report", ["Ay raporu", "Month report", "Raport"], "M6 3h9l4 4v14H6zM9 11h7M9 15h7"],
  ["view", ["Manzara", "View", "Widok"], "M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7zM12 15a3 3 0 100-6 3 3 0 000 6z"],
];
/** Two of the apps are pages of the desk, and one looks at the village. */
const LEAVES = { album: 'data-screen="history"', report: 'data-screen="report"', view: 'id="town-watch"' };
const waiting = (s) => (s.ended ? [] : openRequests(s));

export const phoneButton = (s) => {
  const n = waiting(s).length;
  return `<button type="button" class="tool is-phone" id="phone-open" title="${T("Telefon", "Phone", "Telefon")}">${PHONE}<span>${T("Telefon", "Phone", "Telefon")}</span>${n ? `<i class="phone-dot" aria-hidden="true"></i>` : ""}</button>`;
};

/* ---- home ---- */
const HILLS = `<svg class="phone-hills" viewBox="0 0 300 120" preserveAspectRatio="none" aria-hidden="true"><path fill="#3c3f6b" d="M0 60l40-26 34 20 46-38 44 34 40-22 50 34 46-18v76H0z"/><path fill="#262c50" d="M0 82c50-22 90-14 140-4s110-20 160-6v48H0z"/><path fill="#161d38" d="M0 102c60-12 120-2 170-4s90-8 130-2v24H0z"/><g fill="#ffcd78"><path d="M52 97h4v4h-4zM84 93h4v4h-4zM96 99h4v4h-4zM138 96h4v4h-4zM176 101h4v4h-4zM205 95h4v4h-4zM243 99h4v4h-4z"/></g></svg>`;
function home(s) {
  const e = economy(s),
    left = e.totalIncome - e.totalCosts,
    unread = waiting(s).length;
  return `<button type="button" class="phone-widget" data-app="bank"><span>${T("Köy kasası", "Village purse", "Kasa wsi")}</span><strong>${lira(s.budget)} TL</strong>${s.ended ? "" : `<small class="${left < 0 ? "is-bad" : "is-good"}">${T("Gelecek ay", "Next month", "W przyszłym miesiącu")} ${left < 0 ? "−" : "+"}${lira(Math.abs(left))} TL</small>`}</button><div class="phone-apps">${APPS.map(
    ([id, name, d]) =>
      `<button type="button" class="phone-app is-${id}" ${LEAVES[id] || `data-app="${id}"`}><i>${icon(d)}${id === "messages" && unread ? `<b>${unread}</b>` : ""}</i><span>${h(say(name))}</span></button>`,
  ).join("")}</div>`;
}

/* ---- messages: what the village asks, answered from the pocket ---- */
const messages = (s) =>
  waiting(s)
    .map((e) => {
      const d = EVENTS.find((d) => d.id === e.id),
        who = askerOf(d);
      return `<article class="chat"><header>${portrait(s, who)}<div><h3>${h(tr(NPCS.find((n) => n.id === who).name))}</h3><small class="due${e.expires <= s.month ? " is-last" : ""}">${h(T(`Son yanıt: ay ${e.expires}`, `Reply by month ${e.expires}`, `Do miesiąca ${e.expires}`))}</small></div></header><div class="bubble"><b>${h(tr(d.title))}</b><p>${h(tr(d.text))}</p></div><div class="chat-replies">${d.choices
        .map((c) => `<div>${button(s, `event:${e.id}:${c.id}`, tr(c.label))}${effects(c.effects)}</div>`)
        .join("")}</div></article>`;
    })
    .join("") || `<p class="phone-empty">${T("Yeni mesaj yok. Köy bu ay senden bir şey istemiyor.", "No new messages. The village asks nothing of you this month.", "Brak nowych wiadomości. W tym miesiącu wieś o nic nie prosi.")}</p>`;

/* ---- contacts: a list, and one person at a time ---- */
function contacts(s, who) {
  const one = NPCS.find((d) => d.id === who);
  if (one) return personCard(s, one);
  const later = neighbours(s),
    guest = later.find((x) => x.p.id === who);
  if (guest) return neighbourCard(s, guest);
  return `<ul class="phone-people">${NPCS.map((d) => {
    const n = s.npcs.find((n) => n.id === d.id);
    return `<li><button type="button" data-app="contacts:${d.id}">${portrait(s, d.id)}<span><strong>${h(tr(d.name))}</strong><small>${n.present ? h(tr(d.goal)) : T("Köyden ayrıldı", "Left the village", "Wyjazd ze wsi")}</small></span><em class="${n.trust < 35 ? "is-bad" : n.trust >= 60 ? "is-good" : ""}" title="${T("Sana güveni", "Trust in you", "Zaufanie do ciebie")}">${Math.round(n.trust)}</em>${NEXT}</button></li>`;
  }).join("")}${later.map((x) => `<li><button type="button" data-app="contacts:${x.p.id}">${neighbourFaces(x)}<span><strong>${h(T(...x.p.name))}</strong><small>${h(x.is.line)}</small></span><em></em>${NEXT}</button></li>`).join("")}</ul><p class="hint">${T("Sayı, kişinin sana güvenidir (100 üzerinden).", "The number is how far they trust you, out of 100.", "Liczba to zaufanie do ciebie, na 100.")}</p>`;
}

/* ---- the ground plan of the village, seen from above: the same places, ways and water ---- */
const LEFT = -92,
  WIDE = 190,
  TOP = 116,
  TALL = 136;
const across = (x) => ((x - LEFT) / WIDE) * 100,
  down = (y) => ((TOP - y) / TALL) * 100;
const line = (points) => points.map(([x, y]) => `${across(x).toFixed(1)},${down(y).toFixed(1)}`).join(" ");
const toneAt = (b) => (!b.open ? "closed" : b.condition < 35 ? "bad" : b.condition < 60 ? "worn" : "good");
const map = (s) =>
  `<div class="phone-map"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polyline class="is-water" points="${line(STREAM)}"/>${ROADS.map((r) => `<polyline class="is-road" points="${line(r.points)}"/>`).join("")}</svg>${BUILDINGS.map((d) => {
    const at = PLACES[d.id];
    return `<button type="button" class="map-pin is-${toneAt(s.buildings.find((b) => b.id === d.id))}" style="left:${across(at.x).toFixed(1)}%;top:${down(at.y).toFixed(1)}%" data-place-card="${d.id}" tabindex="-1" aria-hidden="true">${PLACE_ICONS[d.id]}</button>`;
  }).join("")}</div><ul class="phone-legend" aria-hidden="true"><li class="is-good">${T("Sağlam", "Sound", "Dobry")}</li><li class="is-worn">${T("Yıpranmış", "Worn", "Zużyty")}</li><li class="is-bad">${T("Dökülüyor", "Failing", "Sypie się")}</li><li class="is-closed">${T("Kapalı", "Closed", "Zamknięty")}</li></ul><ul class="phone-list">${BUILDINGS.map((d) => {
    const b = s.buildings.find((b) => b.id === d.id);
    return `<li><button type="button" class="is-${toneAt(b)}" data-place-card="${d.id}">${PLACE_ICONS[d.id]}<strong>${h(tr(d.name))}</strong><small>${b.open ? `${b.condition}/100` : T("Kapalı", "Closed", "Zamknięte")}</small></button></li>`;
  }).join("")}</ul>`;

/* ---- bank ---- */
const bank = (s) =>
  `<div class="bank-card"><span>${T("Köy hesabı", "Village account", "Konto wsi")}</span><strong>${lira(s.budget)} TL</strong><dl><div><dt>${T("Borç", "Debt", "Dług")}</dt><dd>${lira(s.debt)} TL</dd></div><div><dt>${T("Aylık faiz %3", "Interest 3% a month", "Odsetki 3% mies.")}</dt><dd>${lira(economy(s).costs.interest)} TL</dd></div></dl></div><h3>${T("İşlemler", "Transactions", "Operacje")}</h3>${civic(s, ["loan", "repay"])}${budget(s, false)}`;

/* ---- vehicles ---- */
const WHEEL = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#1a1f2c"/><circle cx="${x}" cy="${y}" r="${r * 0.45}" fill="#aab4c6"/>`;
const PICTURES = {
  tractor: `<path fill="#c8402f" d="M58 40h44c5 0 8 3 8 8v10H58z"/><path fill="#8f2c20" d="M100 40h4v-14h-4z"/><path fill="#c8402f" d="M30 14h30v44H30z"/><path fill="#bfe0f2" d="M34 19h22v18H34z"/><path fill="#7d261b" d="M26 10h38v5H26z"/>${WHEEL(42, 58, 17)}${WHEEL(100, 64, 11)}`,
  pickup: `<path fill="#e7e2d6" d="M20 40h30l10-17h28c4 0 7 2 9 6l5 11 12 4v18H20z"/><path fill="#bfe0f2" d="M63 28h13v12H56zM80 28h8l6 12H80z"/><path fill="#b9b2a2" d="M20 46h34v4H20z"/><path fill="#f0a93a" d="M116 38l10 4v26l-10-3z"/>${WHEEL(38, 63, 10)}${WHEEL(97, 63, 10)}`,
  tanker: `<path fill="#56616f" d="M18 54h92v5H18zM110 56h20v3h-20z"/><rect x="22" y="22" width="84" height="32" rx="16" fill="#3f83c4"/><path fill="#2f6aa4" d="M22 38h84c0 9-7 16-16 16H38c-9 0-16-7-16-16z"/><path fill="#d6e6f3" d="M58 17h12v6H58z"/>${WHEEL(52, 63, 10)}${WHEEL(76, 63, 10)}`,
  minibus: `<path fill="#f3efe4" d="M16 22c0-4 3-7 7-7h74c8 0 14 5 17 12l8 18v17H16z"/><path fill="#1f61b6" d="M16 47h106v5H16z"/><path fill="#bfe0f2" d="M22 22h20v16H22zM46 22h20v16H46zM70 22h20v16H70zM94 22h6c5 0 8 3 10 7l4 9H94z"/>${WHEEL(40, 63, 10)}${WHEEL(100, 63, 10)}`,
};
const market = (s) =>
  `<p class="hint">${h(T(`İkinci el ilanlar. Satınca fiyatın %${Math.round(RESALE * 100)}'i döner, sağladığı fayda gider.`, `Second-hand listings. Selling returns ${Math.round(RESALE * 100)}% of the price and takes the benefit away.`, `Ogłoszenia z drugiej ręki. Sprzedaż zwraca ${Math.round(RESALE * 100)}% ceny i zabiera korzyść.`))}</p>${VEHICLES.map((v) => {
    const has = s.vehicles?.includes(v.id),
      net = v.income - v.upkeep;
    return `<article class="listing${has ? " is-ours" : ""}"><div class="listing-picture"><svg viewBox="0 0 136 80" aria-hidden="true">${PICTURES[v.id]}</svg>${has ? `<span class="stamp">${T("Köyün malı", "Owned", "Własność wsi")}</span>` : ""}</div><div class="listing-head"><h3>${h(say(v.name))}</h3><strong>${lira(has ? v.price * RESALE : v.price)} TL</strong></div><dl class="listing-money"><div><dt>${T("Aylık gider", "Monthly cost", "Koszt mies.")}</dt><dd>${lira(v.upkeep)} TL</dd></div><div><dt>${T("Aylık kazanç", "Monthly earnings", "Zarobek mies.")}</dt><dd>${v.income ? `${lira(v.income)} TL` : "–"}</dd></div><div class="${net < 0 ? "is-bad" : "is-good"}"><dt>${T("Kalan", "Net", "Netto")}</dt><dd>${net < 0 ? "−" : "+"}${lira(Math.abs(net))} TL</dd></div></dl><div class="phone-gain"><span>${T("Hemen", "At once", "Od razu")}</span>${effects(v.effects)}<span>${T("Her ay", "Monthly", "Co mies.")}</span>${effects(v.monthly)}</div>${button(s, `${has ? "sell" : "buy"}:${v.id}`, has ? T("Sat", "Sell", "Sprzedaj") : T("Satın al", "Buy", "Kup"))}</article>`;
  }).join("")}`;

/* ---- e-Vatandaş: a made-up public service, no sign-in and nothing to type ---- */
/** The village's papers, each read from the save; [where it is dealt with, name, what it says, does it hurt]. */
export function villagePapers(s) {
  const shut = s.buildings.filter((b) => !b.open).length,
    own = s.vehicles?.length || 0,
    gone = s.npcs.filter((n) => !n.present).length;
  return [
    ["contacts", T("Nüfus kaydı", "Civil record", "Akta stanu cywilnego"), T(`${population(s)} kişi`, `${population(s)} people`, `Osoby: ${population(s)}`), false],
    ["contacts", T("Adres değişikliği", "Change of address", "Zmiana adresu"), gone ? T(`${gone} kişi köyden ayrıldı`, gone === 1 ? "1 person has left" : `${gone} people have left`, `Wyjechali: ${gone}`) : T("Tanıdıklarından giden yok", "Nobody you know has left", "Nikt ze znajomych nie wyjechał"), gone > 0],
    ["map", T("Köy tapuları", "Village deeds", "Akty własności wsi"), shut ? T(`${s.buildings.length} yapı, ${shut} kapalı`, `${s.buildings.length} buildings, ${shut} closed`, `Budynki: ${s.buildings.length}, zamknięte: ${shut}`) : T(`${s.buildings.length} yapı, hepsi açık`, `${s.buildings.length} buildings, all open`, `Budynki: ${s.buildings.length}, wszystkie otwarte`), shut > 0],
    ["market", T("Araç tescili", "Vehicle registration", "Rejestracja pojazdu"), own ? T(`Köyün ${own} aracı var`, own === 1 ? "The village owns 1 vehicle" : `The village owns ${own} vehicles`, `Pojazdy wsi: ${own}`) : T("Köye kayıtlı araç yok", "No vehicle in the village's name", "Brak pojazdu na wieś"), false],
    ["bank", T("Borç ve icra", "Debts and enforcement", "Długi i egzekucja"), s.debt ? `${lira(s.debt)} TL` : T("Açık dosya yok", "No open file", "Brak otwartych spraw"), s.debt > 0],
  ];
}
const citizen = (s) => {
  const papers = villagePapers(s),
    bad = papers.filter((p) => p[3]).length;
  return `<p class="hint">${h(bad ? T(`Bakman gereken ${bad} kayıt var.`, bad === 1 ? "One entry needs your attention." : `${bad} entries need your attention.`, `Wpisy wymagające uwagi: ${bad}.`) : T("Kuyruk yok, sıra no yok. Kayıtların temiz.", "No queue, no ticket. Your records are in order.", "Bez kolejki i numerka. Wszystko w porządku."))}</p><h3>${T("Belgelerin", "Your papers", "Twoje dokumenty")}</h3><ul class="phone-people papers">${papers.map(([app, name, says, hurts]) => `<li><button type="button" data-app="${app}"><span><strong>${h(name)}</strong><small${hurts ? ' class="is-bad"' : ""}>${h(says)}</small></span>${NEXT}</button></li>`).join("")}</ul><h3>${T("Başvurular", "Applications", "Wnioski")}</h3>${civic(s, ["housing", "support"])}`;
};

/* ---- the draw ---- */
const luck = (s) => {
  const [[first, big], [second, small]] = TICKET.prizes;
  const row = (n, prize) => `<tr><td>${n}</td><td>${prize}</td></tr>`;
  return `<div class="ticket"><span>${T("Aylık çekiliş", "Monthly draw", "Losowanie miesięczne")}</span><strong>${lira(big)} TL</strong><small>${h(monthName(s.month))}, ${T("bilet", "ticket", "los")} ${lira(TICKET.cost)} TL</small></div><table class="odds"><thead><tr><th>${T("100 biletten", "Of 100 tickets", "Na 100 losów")}</th><th>${T("Kazanç", "Prize", "Wygrana")}</th></tr></thead><tbody>${row(first, `${lira(big)} TL`)}${row(second, `${lira(small)} TL`)}${row(100 - first - second, T("Boş", "Nothing", "Nic"))}</tbody></table>${button(s, "ticket", T("Bilet al", "Buy a ticket", "Kup los"))}<p class="hint">${h(T(`Uzun vadede kaybettirir. Köy parasıyla oynadığın duyulur, güven ${Math.abs(TICKET.trust)} puan düşer. Oyun parasıdır, gerçek para yoktur.`, `Over time it loses money. People hear you gamble village money and trust falls by ${Math.abs(TICKET.trust)}. It is game money; no real money is involved.`, `Z czasem traci się pieniądze. Wieś słyszy, że grasz jej pieniędzmi, a zaufanie spada o ${Math.abs(TICKET.trust)}. To pieniądze z gry, nie prawdziwe.`))}</p>`;
};

const PAGES = { messages, contacts, map, bank, market, citizen, luck };

/** app is the open page, or a page and one entry in it ("contacts:nermin"). */
export function phoneHtml(s, app, note = "") {
  const [id, item] = String(app || "").split(":"),
    open = APPS.find((a) => a[0] === id && PAGES[id]),
    free = Math.max(0, (s.capacityMax || 10) - (s.capacityUsed || 0));
  const title = open ? say(open[1]) : s.name;
  return `<section class="phone${open ? ` is-${id}` : " is-home"}" role="dialog" aria-modal="true" aria-label="${T("Telefon", "Phone", "Telefon")}">${open ? "" : HILLS}<p class="phone-status"><span>${h(monthName(s.month))}, ${T("ay", "month", "miesiąc")} ${s.month}/24</span><span class="phone-crew">${T("Kalan kapasite", "Capacity left", "Zostało pracy")} <b>${free}</b><i style="--full:${Math.round((free / (s.capacityMax || 10)) * 100)}%"></i></span></p><header>${open ? `<button type="button" data-app="${item ? id : ""}" aria-label="${T("Geri", "Back", "Wstecz")}">${BACK}</button>` : "<span></span>"}<h2>${h(title)}</h2><button type="button" data-phone-close aria-label="${T("Telefonu kapat", "Put the phone away", "Odłóż telefon")}">${CLOSE}</button></header><p class="phone-note" role="status">${h(note)}</p><div class="phone-screen" tabindex="-1" data-at="${h(app || "home")}">${open ? PAGES[id](s, item) : home(s)}</div></section>`;
}
