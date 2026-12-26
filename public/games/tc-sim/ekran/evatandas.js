/**
 * e-Vatandaş: the official side of a life on one page. A made-up service, with no sign-in and no number to
 * type. Every paper is read from the life itself and leads to the screen that deals with it; the moves below
 * are the weekly decisions and the counters that exist anyway. The page changes nothing by being opened.
 * Before the smartphone the same page is the window at the office: the game's service opens in 2008.
 */
import { criminalRecords } from "../js/criminal-justice.js?v=10";
import { icraCase } from "../js/icra.js?v=10";
import { fiscalSocialSummary } from "../js/social-insurance.js?v=10";
import { ikon } from "./ikon.js?v=10";
import { kunye } from "./parca.js?v=10";
import { etkiHtml, etkiler, kararKarti } from "./karar.js?v=10";
import { kacir, soz, tarihParca } from "./dil.js?v=10";

/** The counters of the neighbourhood that are the state's, in the order of the papers. */
export const KURUMLAR = ["muhtar", "daire", "karakol", "avukat"];
/** Weekly decisions that are a petition: what has to be done in person or behind the state's back is not here. */
export const DILEKCELER = ["asker-tecil", "icra-pay", "icra-installment", "icra-object", "icra-evidence", "icra-appeal"];

const medeni = (state) => {
  const u = state.household.union || {};
  return u.separatedSince ? soz("evli, ayrı yaşıyor", "married, living apart", "w separacji") : u.marriedSince ? soz("evli", "married", "w małżeństwie") : soz("bekâr", "single", "stan wolny");
};
/** `ad` holds names the page already speaks in the player's language; `sicil` counts what the police desk of the quarter wrote. */
export function belgeler(state, { money, ad = {}, sicil = 0 } = {}) {
  const d = tarihParca(state.player.birthDate), work = fiscalSocialSummary(state), file = icraCase(state), late = Math.round(state.finances.arrears || 0), records = criminalRecords(state).length + sicil;
  const army = state.flags?.askerlik || {}, owned = (state.wealth.properties || []).length, retired = state.career.retirement?.status === "retired";
  const rows = [
    { id: "nufus", git: "relationships", simge: "kisi", ad: soz("Nüfus kaydı", "Civil record", "Akta stanu cywilnego"), alt: `${soz(`${d.gun} ${d.ay} ${d.yil}`, `${d.gun} ${d.ay} ${d.yil}`, `${d.gun}.${String(d.ayNo).padStart(2, "0")}.${d.yil}`)}, ${kacir(state.player.city)}`, son: medeni(state) },
    { id: "calisma", git: "career", simge: "is", ad: soz("Çalışma dökümü", "Work record", "Historia zatrudnienia"), alt: retired ? soz("Emekli", "Retired", "Na emeryturze") : ad.is || soz("Kayıtlı işin yok", "No registered job", "Brak zarejestrowanej pracy"), son: soz(`${work.insurance.coveredWeeks} hafta`, `${work.insurance.coveredWeeks} weeks`, `${work.insurance.coveredWeeks} tyg.`) },
    { id: "diploma", git: "education", simge: "okul", ad: soz("Mezuniyet belgesi", "Diploma", "Dyplom"), alt: ad.okul || "", son: "" },
    { id: "adres", git: "home", simge: "ev", ad: soz("Adres ve tapu", "Address and deeds", "Adres i własność"), alt: ad.ev || "", son: owned ? soz(`${owned} tapu`, owned === 1 ? "1 deed" : `${owned} deeds`, `Akty: ${owned}`) : soz("tapu yok", "no deeds", "brak aktów") },
    { id: "arac", git: "emlak", simge: "araba", ad: soz("Araç tescili", "Vehicle registration", "Rejestracja pojazdu"), alt: ad.arac || soz("Üstüne kayıtlı araç yok", "No vehicle in your name", "Brak pojazdu na ciebie"), son: "" },
    { id: "borc", git: "finance", simge: "tokmak", kotu: Boolean(file || late), ad: soz("Borç ve icra", "Debts and enforcement", "Długi i egzekucja"), alt: file ? soz("Açık icra dosyan var", "An enforcement file is open", "Otwarta sprawa egzekucyjna") : late ? soz("Gecikmiş ödemen var", "You have an overdue payment", "Masz zaległość") : soz("Açık dosya yok", "No open file", "Brak otwartych spraw"), son: file ? money(Math.round(file.payload.owed ?? file.payload.amount)) : late ? money(late) : "" },
    { id: "sicil", git: "history", simge: "dosya", kotu: records > 0, ad: soz("Adli sicil", "Criminal record", "Rejestr karny"), alt: records ? soz("İşveren bunu görür", "Employers see this", "Pracodawcy to widzą") : soz("Kaydın temiz", "Your record is clean", "Czysta kartoteka"), son: records ? soz(`${records} kayıt`, records === 1 ? "1 entry" : `${records} entries`, `Wpisy: ${records}`) : "" },
  ];
  if (state.player.gender !== "woman") {
    const [alt, kotu] = { serving: [soz("Şu an askersin", "You are serving now", "Teraz służysz")], done: [soz("Yapıldı", "Done", "Odbyta")], avoided: [soz("Yoklama kaçağı", "Missed the call-up", "Uchylanie się od wezwania"), true], "aged-out": [soz("Yaşın geçti", "Past the age", "Wiek poborowy minął")] }[army.mode] || (army.tecilUsed ? [soz("Tecilli", "Deferred", "Odroczona")] : [soz("İşlem yok", "Nothing on file", "Brak wpisu")]);
    rows.push({ id: "askerlik", git: "calendar", simge: "kalkan", kotu: Boolean(kotu), ad: soz("Askerlik durumu", "Military service", "Służba wojskowa"), alt, son: "" });
  }
  return rows;
}

export function evatandasHtml(state, { money, ad, sicil, akilli = true, todo = [], counters = "", result = "" } = {}) {
  const rows = belgeler(state, { money, ad, sicil }), bad = rows.filter((r) => r.kotu).length;
  const papers = rows.map((r) => `<li><button type="button" class="belge${r.kotu ? " kotu" : ""}" data-belge="${r.id}" data-view="${r.git}">${ikon(r.simge)}<span><b>${r.ad}</b>${r.alt ? `<small>${r.alt}</small>` : ""}</span>${r.son ? `<em>${r.son}</em>` : ""}</button></li>`).join("");
  const moves = todo.map((d) => { const card = kararKarti(d.id); return `<button type="button" data-decision="${d.id}">${ikon(card.simge)}<span>${kacir(d.title)}</span><span class="etkiler">${etkiHtml(etkiler(d.detail, d.id), money, 2)}</span></button>`; }).join("");
  return `<div class="evatandas">${kunye({ simge: "dosya", baslik: akilli ? soz("e-Vatandaş", "e-Citizen", "e-Obywatel") : soz("Devlet dairesi", "The public office", "Urząd"), alt: bad ? soz(`Bakman gereken ${bad} kayıt var.`, bad === 1 ? "One entry needs your attention." : `${bad} entries need your attention.`, `Wpisy wymagające uwagi: ${bad}.`) : akilli ? soz("Kuyruk yok, sıra no yok. Kayıtların temiz.", "No queue, no ticket. Your records are in order.", "Bez kolejki i numerka. Wszystko w porządku.") : soz("Sıra numaran var, acelen yok. Kayıtların temiz.", "You have a ticket and no hurry. Your records are in order.", "Masz numerek i czas. Wszystko w porządku.") })}
    <section class="panel"><div class="panel-head"><h2>${soz("Belgelerin", "Your papers", "Twoje dokumenty")}</h2></div><ul class="belgeler">${papers}</ul></section>
    ${moves || result ? `<section class="panel tel-is"><h2>${soz("Dilekçeler", "Petitions", "Wnioski")}</h2>${moves}${result}</section>` : ""}
    <section class="panel"><div class="panel-head"><h2>${soz("Kurumlar", "Offices", "Urzędy")}</h2></div>${counters}</section></div>`;
}
