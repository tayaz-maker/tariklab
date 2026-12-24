/**
 * The watch on the wrist: pulse and health at a glance. The engine has no pulse of its own; it is read off what the
 * engine does know (stress, energy, health, hunger, illness, what is in the blood, what was just done), the same
 * way for the same life. It decides nothing, costs nothing and is not saved.
 */
import { capital, say, translateText as tx } from "./i18n.mjs";
import { faceOf, icon, titleOf } from "./icons.mjs";
import { price, span } from "./masa-ui.mjs";
import { needsOf } from "./suggest.mjs";

const esc = (value) => String(value ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const within = (n, low, high) => Math.max(low, Math.min(high, n));

/** Heartbeats a move leaves behind until the next one. */
const EFFORT = [
  [/^exercise$|^daramcik:saha/, 42], [/^daramcik:suc:/, 34], [/^daramcik:gece:/, 26], [/^walk:/, 20],
  [/^(work|district:shift)$|^business:serve/, 12], [/^daramcik:(bj|poker|rulet|at):/, 12], [/^conflict:/, 10],
  [/^(sleep|rest|world:rest)$|^daramcik:hamam/, -6],
];
/** { pulse, reasons }: reasons name only what really moved the number, the strongest first. */
export function pulseOf(state, { hour = 12, last = "" } = {}) {
  const p = state.player, body = state.daramcik?.body, illness = state.expansion?.institutions?.illness;
  const high = (id) => (body?.high?.[id] || 0) > 0, effort = EFFORT.find(([test]) => test.test(last))?.[1] || 0;
  const parts = [
    [p.stress * 0.32, () => say("Stresin yüksek", "Your stress is high", "Masz duży stres"), 13],
    [(100 - p.energy) * 0.1, () => say("Yorgunsun", "You are tired", "Jesteś zmęczony"), 6],
    [(100 - p.health) * 0.14, () => say("Sağlığın düşük", "Your health is low", "Słabe zdrowie"), 7],
    [p.hunger < 30 ? 5 : 0, () => say("Açsın", "You are hungry", "Jesteś głodny"), 1],
    [illness ? 4 + illness.severity * 0.14 : 0, () => say("Hastasın", "You are ill", "Jesteś chory"), 1],
    [(body?.flu || 0) > state.time ? 9 : 0, () => say("Gripsin", "You have the flu", "Masz grypę"), 1],
    [(body?.alkol || 0) * 0.16, () => say("Kanında alkol var", "There is alcohol in your blood", "Masz alkohol we krwi"), 1],
    [high("amfetamin") || high("kokain") ? 30 : 0, () => say("Uyarıcı etkisindesin", "You are on a stimulant", "Jesteś pod wpływem środka pobudzającego"), 1],
    [effort, () => say("Az önce hareket ettin", "You have just exerted yourself", "Przed chwilą był wysiłek"), 10],
  ];
  const pulse = Math.round(within(58 + parts.reduce((sum, [n]) => sum + n, 0) - (hour < 6 ? 5 : 0), 46, 170));
  return { pulse, reasons: parts.filter(([n, , from]) => n >= from).sort((a, b) => b[0] - a[0]).map(([, text]) => text()) };
}
export const pulseWord = (n) => (n < 60 ? say("Dingin", "Calm", "Spokojne") : n < 85 ? say("Normal", "Normal", "W normie") : n < 110 ? say("Yüksek", "High", "Podwyższone") : say("Çok yüksek", "Very high", "Bardzo wysokie"));
const mood = (v) => (v < 30 ? "is-low" : v < 46 ? "is-thin" : "is-good");

/** What the body cries for, for the phone: the watch passes it on. */
export function watchAlert(state) {
  const need = needsOf(state);
  return need.ill ? say("Sağlığın düşük, hekime görün", "Your health is low, see a doctor", "Słabe zdrowie, idź do lekarza")
    : need.starving ? say("Açsın, bir şeyler ye", "You are hungry, eat something", "Jesteś głodny, zjedz coś")
      : need.spent ? say("Bitkinsin, dinlen ya da uyu", "You are exhausted, rest or sleep", "Jesteś wyczerpany, odpocznij") : "";
}
/** At most two moves that help the body now, out of those the engine offers. */
export function careMoves(state, actions) {
  const need = needsOf(state), open = new Map(actions.filter((a) => !a.disabled).map((a) => [a.id, a]));
  const wanted = [
    ...(need.ill ? ["doctor", "clinic", "institution:clinic", "medicine"] : []),
    ...(need.hungry ? ["cook", "world:meal", "soup", "eat", "snack"] : []),
    ...(need.tired ? ["sleep", "world:rest", "rest"] : []),
    ...(need.uneasy ? ["rest", "exercise", "world:rest"] : []),
  ];
  const kind = (id) => (/doctor|clinic|medicine/.test(id) ? "cure" : /cook|meal|soup|eat|snack/.test(id) ? "food" : "rest"), out = [];
  for (const id of wanted) if (open.has(id) && !out.some((a) => kind(a.id) === kind(id))) out.push(open.get(id));
  return out.slice(0, 2);
}

const NEEDS = [
  ["health", "health", () => say("Sağlık", "Health", "Zdrowie")], ["energy", "energy", () => say("Enerji", "Energy", "Energia")],
  ["hunger", "food", () => say("Tokluk", "Fullness", "Sytość")], ["stress", "stress", () => say("Stres", "Stress", "Stres")],
];
/** A quarter of the ring for each need, clockwise from the upper left corner, where its number stands. */
function ring(values) {
  const R = 88, quarter = (2 * Math.PI * R) / 4, gap = 14, room = quarter - gap;
  const order = ["energy", "stress", "hunger", "health"];
  return `<svg class="watch-ring" viewBox="0 0 200 200" aria-hidden="true" focusable="false">${order.map((key, i) => {
    const turn = `rotate(${-90 + i * 90 + (gap / 2 / quarter) * 90} 100 100)`;
    return `<g class="ring-${key}" transform="${turn}"><circle cx="100" cy="100" r="${R}" pathLength="${quarter * 4}" stroke-dasharray="${room} ${quarter * 4}"/><circle class="is-value" cx="100" cy="100" r="${R}" pathLength="${quarter * 4}" stroke-dasharray="${(room * values[key]) / 100} ${quarter * 4}"/></g>`;
  }).join("")}</svg>`;
}

/**
 * vitals from pulseOf; slept: the day of the last sleep; illness: { severity, since } or null; blood: the pack's own
 * line about the body; still: the player has turned motion off.
 */
export function renderWatch({ state, clock, vitals, slept, illness, blood, next, moves, home, still = false }) {
  const { pulse, reasons } = vitals, values = Object.fromEntries(NEEDS.map(([key]) => [key, within(Math.round(state.player[key] || 0), 0, 100)]));
  const [day, month] = String(clock.date).split(" "), alarm = pulse >= 110;
  const corner = ([key, name, label]) => { const v = values[key]; return `<span class="watch-need at-${key} ${mood(key === "stress" ? 100 - v : v)}">${icon(name)}<b>${v}</b><span class="sr-only"> ${label()}</span></span>`; };
  const ago = slept ? clock.day - slept : null;
  const sleep = ago === null ? say("Henüz uyumadın", "You have not slept yet", "Jeszcze nie było snu") : ago <= 0 ? say("Bugün uyudun", "You slept today", "Sen dzisiaj") : ago === 1 ? say("Dün uyudun", "You slept yesterday", "Sen wczoraj") : say(`${ago} gündür uyumadın`, `No sleep for ${ago} days`, `Bez snu od ${ago} dni`);
  const tile = (name, title, value, note = "", tone = "") => `<li class="watch-tile ${tone}">${icon(name)}<div><strong>${esc(title)}</strong><b>${esc(value)}</b>${note ? `<p>${esc(note)}</p>` : ""}</div></li>`;
  const move = (a) => { const { title, verb } = titleOf(tx(a.label)); return `<button class="watch-move" data-action="${esc(a.id)}" data-focus="action:${esc(a.id)}">${icon(faceOf(a.id).name)}<span><strong>${esc(capital(title))}</strong><small>${esc([verb, span(a.minutes), a.cost ? price(a.cost) : ""].filter(Boolean).join(", "))}</small></span></button>`; };
  return `<section class="watch" data-localized><div class="watch-case"><i class="watch-crown" aria-hidden="true"></i><div class="watch-screen" tabindex="0" role="group" aria-label="${say("Saatin ekranı", "Screen of the watch", "Ekran zegarka")}"><h2 tabindex="-1" id="panel-heading" class="sr-only">${say("Akıllı saat", "Smart watch", "Inteligentny zegarek")}</h2>
    <div class="watch-dial">${ring(values)}${NEEDS.map(corner).join("")}
      <div class="watch-centre"><small>${esc(day)} ${esc(tx(month))}</small><strong>${esc(clock.time)}</strong><p class="watch-pulse${alarm ? " is-alarm" : ""}"><span class="beat${still ? " is-still" : ""}" style="--beat:${(60 / pulse).toFixed(2)}s">${icon("health")}</span><b>${pulse}</b><span>${say("nabız", "bpm", "tętno")}</span></p></div></div>
    <ul class="watch-tiles">
      ${tile("heartbeat", say("Nabız", "Pulse", "Tętno"), `${pulse}, ${pulseWord(pulse).toLocaleLowerCase(say("tr", "en", "pl"))}`, reasons.slice(0, 2).join(". "), pulse >= 85 ? "is-thin" : "")}
      ${tile("bed", say("Uyku", "Sleep", "Sen"), sleep, `${say("Enerji", "Energy", "Energia")} ${values.energy}`, values.energy < 30 || ago > 1 ? "is-low" : "")}
      ${tile("health", say("Hastalık", "Illness", "Choroba"), illness ? `${say("Şiddeti", "Severity", "Nasilenie")} ${illness.severity}/100` : say("Belirti yok", "No symptoms", "Brak objawów"), illness ? say(`${illness.since}. günden beri`, `Since day ${illness.since}`, `Od dnia ${illness.since}`) : "", illness ? "is-low" : "")}
      ${tile("person", say("Vücudun", "Your body", "Twój organizm"), tx(blood))}
      ${next ? tile("calendar", say("Sıradaki", "Next", "Następne"), next) : ""}
    </ul>
    ${moves.length ? `<div class="watch-care"><h3>${say("Şimdi iyi gelir", "Good for you now", "Teraz pomoże")}</h3>${moves.map(move).join("")}</div>` : ""}
    <button class="watch-link" data-tab="${home}">${icon("home")}${say("Ev ve ihtiyaçlar", "Home and needs", "Dom i potrzeby")}</button>
  </div></div></section>`;
}
