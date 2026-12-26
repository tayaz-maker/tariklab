/**
 * The telephone: one device that holds everything done from afar - talk, bank,
 * shops, cars, maps and bets. It ages with the calendar: a desk telephone with its
 * notebook, a keypad phone, a smartphone. It only reads the life; every entry
 * opens the same screen in every decade and changes nothing by itself.
 */
import { PHONE_GROUPS } from "../js/navigation.js?v=10";
import { SECTIONS, sectionName } from "../js/ui-shell.js?v=10";
import { ikon } from "./ikon.js?v=10";
import { portre } from "./portre.js?v=10";
import { gorunumOf } from "./gorunum.js?v=10";
import { etkiHtml, etkiler, kararKarti } from "./karar.js?v=10";
import { saatUyarisi } from "./saat.js?v=10";
import { firsat } from "./oner.js?v=10";
import { dil, kacir, soz, tarihParca } from "./dil.js?v=10";

/** The first mobile call in Türkiye was made in 1994; the game's smartphone reaches the shops in 2008. */
export const telefonTuru = (state) => { const { yil } = tarihParca(state.time.date); return yil < 1994 ? "ev" : yil < 2008 ? "tus" : "akilli"; };
export const telefonSimgesi = (state) => (telefonTuru(state) === "ev" ? "telefon" : "cep");

const gorusmeyeli = (state, person) => Math.max(0, state.time.absoluteWeek - (person.social?.lastMeaningfulContactWeek || 0));
/** People worth a call, the most neglected of the close ones first. `home` are those who share the player's roof. */
export function hizliArama(state, home = [], limit = 4) {
  const partner = state.social?.currentPartnerNpcId, near = (p) => (p.id === partner ? 3 : p.roleId === "family" ? 2 : 0) * 12 + (Number(state.relationships[p.id]) || 0) / 4;
  return state.people.filter((p) => !p.deceased && !home.includes(p.id))
    .map((p) => ({ person: p, hafta: gorusmeyeli(state, p), sira: near(p) + Math.min(30, gorusmeyeli(state, p)) }))
    .sort((a, b) => b.sira - a.sira || a.person.id.localeCompare(b.person.id)).slice(0, limit);
}

/** What lights up on the screen, the urgent ones first; each line opens the place that deals with it. */
export function bildirimler(state, { money, urgent = 0, calls = [], limit = 3 } = {}) {
  const out = [], late = state.finances.arrears || 0;
  if (late > 0) out.push({ git: "finance", simge: "uyari", acil: true, ad: soz("Gecikmiş borcun var", "You have an overdue debt", "Masz zaległy dług"), alt: money(late) });
  if (urgent) out.push({ git: "inbox", simge: "mesaj", ad: soz("Günü gelen bir iş var", "Something is due", "Coś czeka na dziś"), alt: soz(`${urgent} tanesi bu haftaya kadar`, `${urgent} due by this week`, `Do tego tygodnia: ${urgent}`) });
  const wrist = saatUyarisi(state);
  if (wrist) out.push(wrist);
  const open = firsat(state);
  if (state.career.pendingJob) out.push({ git: "career", simge: "is", ad: soz("Yeni işin yakında başlıyor", "Your new job starts soon", "Wkrótce nowa praca"), alt: soz("İşe hazırlan", "Get ready for it", "Przygotuj się") });
  else if (open) out.push({ git: open.git, simge: open.simge, ad: soz("Daha iyi iş var", "A better job", "Lepsza praca"), alt: soz("İlana bak", "See the advert", "Zobacz ogłoszenie") });
  const far = calls.filter((c) => c.person.roleId === "family" || c.person.id === state.social?.currentPartnerNpcId).find((c) => c.hafta >= 6);
  if (far) out.push({ kisi: far.person.id, simge: "telefon", ad: kacir(far.person.name), alt: soz(`${far.hafta} haftadır sesini duymadı`, `Has not heard from you for ${far.hafta} weeks`, `Nie słyszy cię od ${far.hafta} tyg.`) });
  // Whoever has played before is not left alone by the bookmaker.
  if (telefonTuru(state) !== "ev" && (state.flags?.gamblingWeeks || 0) > 0 && state.time.absoluteWeek % 4 === 1) out.push({ git: "kumar", simge: "zar", ad: soz("Tanımadığın bir numara", "A number you do not know", "Nieznany numer"), alt: soz("“Seni özledik.” Paranı özlemişler.", "“We miss you.” They miss your money.", "„Tęsknimy”. Za twoimi pieniędzmi.") });
  return out.slice(0, limit);
}

const MASA_TELEFONU = `<svg class="tel-masa" viewBox="0 0 220 104" aria-hidden="true" focusable="false"><path d="M44 98c0-26 14-52 30-58h72c16 6 30 32 30 58a4 4 0 0 1-4 4H48a4 4 0 0 1-4-4Z" fill="#8f2f2b"/><path d="M52 98c1-22 13-44 26-50h64c13 6 25 28 26 50Z" fill="#b13f38"/><path d="M18 34C18 14 60 6 110 6s92 8 92 28c0 9-7 13-18 13h-14c-9 0-12-5-12-12 0-5-20-9-48-9s-48 4-48 9c0 7-3 12-12 12H36c-11 0-18-4-18-13Z" fill="#8f2f2b"/><path d="M24 31c4-12 42-19 86-19s82 7 86 19c-10-8-46-12-86-12s-76 4-86 12Z" fill="#c9564d"/><circle cx="110" cy="72" r="27" fill="#f3e6cb"/><circle cx="110" cy="72" r="9" fill="#8f2f2b"/>${Array.from({ length: 10 }, (_, i) => { const a = (i * 30 - 200) * Math.PI / 180; return `<circle cx="${(110 + Math.cos(a) * 18).toFixed(1)}" cy="${(72 + Math.sin(a) * 18).toFixed(1)}" r="3.6" fill="#5a1f1c"/>`; }).join("")}</svg>`;

/** Weekly decisions that need nothing but a telephone. They cost the same time here as anywhere else. */
export const TELEFONDAN = ["call-anne", "reconnect-mehmet", "job-search", "budget-check", "icra-workaround"];

/**
 * The home page of the device. `alt` gives one live word for an app (the notebook prints it beside the name),
 * `badges` the number on it, `todo` the decisions that can be settled with a call.
 */
export function telefonHtml(state, { alt = {}, badges = {}, notes = [], calls = [], todo = [], money, result = "" } = {}) {
  const language = dil(), tur = telefonTuru(state), t = tarihParca(state.time.date);
  const app = (id) => `<button type="button" class="tel-uyg u-${id}" data-view="${id}"><span class="tel-simge">${ikon(SECTIONS[id][0])}${badges[id] ? `<b class="tel-rozet">${badges[id]}</b>` : ""}</span><span class="tel-ad">${id === "evatandas" && tur !== "akilli" ? soz("Devlet dairesi", "Public office", "Urząd") : sectionName(id, language)}</span>${tur === "ev" && alt[id] ? `<small>${alt[id]}</small>` : ""}</button>`;
  const [talk, trade, places] = PHONE_GROUPS;
  const lines = notes.length ? `<div class="tel-bildirim">${notes.map((n) => `<button type="button" class="${n.acil ? "acil" : ""}" ${n.kisi ? `data-open-person="${n.kisi}"` : `data-view="${n.git}"`}>${ikon(n.simge)}<span><b>${n.ad}</b><small>${n.alt}</small></span></button>`).join("")}</div>` : "";
  const faces = calls.length ? `<div class="tel-hizli" role="group" aria-label="${soz("Hızlı arama", "Speed dial", "Szybkie wybieranie")}">${calls.map(({ person }) => `<button type="button" data-open-person="${person.id}"><span class="vesika">${portre(gorunumOf(state, person.id))}</span><span class="tel-ad">${kacir(String(person.name).split(" ")[0])}</span></button>`).join("")}</div>` : "";
  const quick = todo.length ? `<div class="tel-is"><h2>${soz("Şimdi telefondan yap", "Do it by phone now", "Załatw to przez telefon")}</h2>${todo.map((d) => { const card = kararKarti(d.id); return `<button type="button" data-decision="${d.id}">${ikon(card.simge)}<span>${kacir(d.title)}</span><span class="etkiler">${etkiHtml(etkiler(d.detail, d.id), money, 2)}</span></button>`; }).join("")}</div>` : "";
  return `<div class="tel t-${tur}">${tur === "ev" ? MASA_TELEFONU : ""}<p class="tel-saat"><b>${tur === "ev" ? soz("Telefon defteri", "Telephone book", "Notes z numerami") : `${t.gun} ${t.ay}`}</b><small>${tur === "ev" ? `${t.gun} ${t.ay} ${t.yil}, ` : ""}${t.gunAdi}${tur === "ev" ? "" : `, ${t.yil}`}</small></p>${lines}${result}<div class="tel-izgara">${[...trade, ...places].map(app).join("")}</div><div class="tel-alt">${talk.map(app).join("")}</div>${faces}${quick}</div>`;
}

/** The body of the device around whatever it shows: a signal bar above, two keys below. Phones in the player's own hand do without. */
export function telefonGovdesi(state, view, screen) {
  const tur = telefonTuru(state), home = view === "telefon";
  return `<div class="tel-govde t-${tur}"><p class="tel-cubuk" aria-hidden="true"><span>${tur === "ev" ? soz("Ev telefonu", "Home telephone", "Telefon domowy") : "Daramcell"}</span>${tur === "ev" ? "" : '<i class="tel-cekim"><i></i><i></i><i></i><i></i></i><i class="tel-pil"></i>'}</p>${screen}<div class="tel-tus"><button type="button" data-view="${home ? "dashboard" : "telefon"}">${ikon(home ? "ev" : "geri")}<span>${home ? soz("Telefonu bırak", "Put it down", "Odłóż telefon") : soz("Ana ekran", "Home screen", "Ekran główny")}</span></button></div></div>`;
}
