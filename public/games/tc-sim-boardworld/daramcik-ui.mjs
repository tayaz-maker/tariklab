// Daramcık paketinin tezgâhları kompakt kartlar olarak; her uygulama kendi tezgâhlarını ister.
// Düğmeler ortak data-action akışını kullanır; süre, takvim çakışması ve kapalılık nedeni motordan gelir.
import { say } from "./i18n.mjs";
// Açılan kartlar yeniden çizimde açık kalır.
const OPEN = new Set(["icerisi", "canta", "kumar", "ganyan", "sarraf", "borsa"]);
if (typeof globalThis.document?.addEventListener === "function")
  globalThis.document.addEventListener(
    "toggle",
    (event) => {
      const card = event.target;
      if (!card?.classList?.contains("daramcik-card")) return;
      if (card.open) OPEN.add(card.dataset.section);
      else OPEN.delete(card.dataset.section);
    },
    true,
  );
const duration = (m) =>
  !m ? "Anında" : m >= 60 ? `${Math.floor(m / 60)} sa${m % 60 ? ` ${m % 60} dk` : ""}` : `${m} dk`;
const PRICED = /^\S*\d[\d.,]*\s?(?:TL|₺|zł|gram|adet)?$/;

/** Moves that differ only in their stake or amount belong to one row: what, then a button for each amount. */
export function rowsOf(list) {
  const rows = [];
  for (const { action, label } of list) {
    const cut = label.lastIndexOf(" · "), what = cut > 0 ? label.slice(0, cut) : label, amount = cut > 0 ? label.slice(cut + 3) : "";
    const last = rows.at(-1);
    if (amount && PRICED.test(amount) && last?.what === what && last.items[0].amount) last.items.push({ action, label, amount });
    else rows.push({ what, items: [{ action, label, amount: PRICED.test(amount) ? amount : "" }] });
  }
  return rows;
}

function button({ action: a, label }, esc) {
  const told = a.disabled ? a.reason : duration(a.minutes);
  return `<button class="secondary daramcik-act" data-action="${esc(a.id)}" data-focus="action:${esc(a.id)}" ${a.disabled ? "disabled" : ""} title="${esc(told)}"><span>${esc(label)}</span><small>${esc(told)}</small></button>`;
}
function stakes(row, esc) {
  return `<div class="stake-row"><span>${esc(row.what)}</span><div>${row.items
    .map(({ action: a, label, amount }) => `<button class="secondary" data-action="${esc(a.id)}" data-focus="action:${esc(a.id)}" aria-label="${esc(label)}" ${a.disabled ? `disabled title="${esc(a.reason)}"` : ""}>${esc(amount)}</button>`)
    .join("")}</div></div>`;
}

const facts = (lines) => (lines.length ? `<dl class="daramcik-lines">${lines.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("")}</dl>` : "");
const moves = (list, esc) => {
  const rows = rowsOf(list), single = rows.filter((r) => r.items.length === 1), several = rows.filter((r) => r.items.length > 1);
  return `${single.length ? `<div class="daramcik-actions">${single.map((r) => button(r.items[0], esc)).join("")}</div>` : ""}${several.length ? `<div class="stake-rows">${several.map((r) => stakes(r, esc)).join("")}</div>` : ""}`;
};
/** What lies on the table of a game that is being played, by the names the pack gives its lines. */
const ON_TABLE = { Blackjack: ["Senin elin", "Krupiyenin açık kartı", "Bahis"], Poker: ["Elin", "Giriş"] };
/** The back room holds three games: each gets its own table, the one being played first. */
function gameTables(list, lines, esc) {
  const games = new Map();
  for (const { action, label } of list) {
    const [game, ...rest] = label.split(" · ");
    games.set(game, [...(games.get(game) || []), { action, label: rest.join(" · ") }]);
  }
  const laid = (game) => lines.filter(([k]) => ON_TABLE[game]?.includes(k)), held = ({ action }) => action.id.includes("poker:toggle");
  return [...games]
    .sort(([a], [b]) => laid(b).length - laid(a).length)
    .map(([game, own]) => {
      const cards = own.filter(held);
      return `<section class="game-table"><h4>${esc(game)}</h4>${facts(laid(game).map(([k, v]) => [esc(k), esc(v)]))}${cards.length ? `<div class="hand" role="group" aria-label="${say("Elindeki kartlar, değiştireceklerini işaretle", "Your cards, mark those to change", "Twoje karty, zaznacz do wymiany")}">${cards.map(({ action, label }) => `<button class="secondary" data-action="${esc(action.id)}" data-focus="action:${esc(action.id)}" aria-pressed="${label.startsWith("✕")}">${esc(label.replace("✕ ", ""))}</button>`).join("")}</div>` : ""}${moves(own.filter((x) => !held(x)), esc)}</section>`;
    })
    .join("");
}

/** The counters with these ids, in this order. Whoever is locked up only has the days to count. */
export function renderCounters({ view, actions, esc, ids }) {
  const byId = new Map(view.sections.map((s) => [s.id, s]));
  const wanted = byId.has("icerisi") ? ["icerisi"] : ids;
  return wanted
    .map((id) => byId.get(id))
    .filter(Boolean)
    .map((section) => {
      const list = actions
        .filter((a) => a.category === "daramcik" && a.section === section.id)
        .map((action) => ({ action, label: action.label.slice(section.title.length + 3) || action.label }));
      const games = section.id === "kumar" && list.length > 0, onTables = games ? Object.values(ON_TABLE).flat() : [];
      const lines = facts((section.lines || []).filter(([k]) => !onTables.includes(k)).map(([k, v]) => [esc(k), esc(v)]));
      const buttons = games ? gameTables(list, section.lines, esc) : moves(list, esc);
      const note = !section.note ? "" : section.id === "kumar" ? `<details class="game-rules" data-fold="game-rules"><summary data-localized>${say("Kurallar", "Rules", "Zasady")}</summary><p class="tiny">${esc(section.note)}</p></details>` : `<p class="tiny daramcik-note">${esc(section.note)}</p>`;
      const closed = section.closed ? `<p class="action-reason">${esc(section.closed)}</p>` : "";
      return `<details class="daramcik-card" data-section="${esc(section.id)}" ${OPEN.has(section.id) ? "open" : ""}><summary><strong>${esc(section.title)}</strong>${section.closed ? `<span class="tiny">${esc(section.closed)}</span>` : ""}</summary><p class="tiny">${esc(section.sub)}</p>${note}${closed}${lines}${buttons}</details>`;
    })
    .join("");
}
export const renderFeed = (view, esc) =>
  view.feed.length
    ? `<section class="daramcik-group"><h3>${esc("Mahallede konuşulanlar")}</h3><ul class="daramcik-feed">${view.feed
        .slice()
        .reverse()
        .map((x) => `<li>${esc(x.text)}</li>`)
        .join("")}</ul></section>`
    : "";
