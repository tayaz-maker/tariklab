/**
 * What would a friend tell the player to do this week? Three decisions with a
 * reason, taken from what the screen already shows. Only reads the life; every
 * suggestion is an ordinary decision with its ordinary rules.
 */
import { applyDecision, canApplyDecision, getAvailableDecisions } from "../js/time.js?v=10";
import { getWeeklyActivityLimit, isCriticalHealth } from "../js/state.js?v=10";
import { JOBS, getJobById, getMonthlySummary } from "../js/life.js?v=10";
import { isEligibleForJob } from "../js/education.js?v=10";
import { soz } from "./dil.js?v=10";
import { kararKarti } from "./karar.js?v=10";

const gorusme = (state, id) => { const p = state.people?.find((x) => x.id === id); return p && !p.deceased ? Math.max(0, state.time.absoluteWeek - (p.social?.lastMeaningfulContactWeek || 0)) : 0; };
const sira = (state, id) => { let h = state.time.absoluteWeek * 31; for (const c of id) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return ((h ^ (h >>> 13)) >>> 0) % 12; };

/** [weight, reason] for one decision, or null when there is nothing to say about it. */
function gerekce(state, id, ay) {
  const { energy, stress, health } = state.health, partner = state.social?.currentPartnerNpcId, bag = partner ? state.people.find((p) => p.id === partner)?.social : null, streak = state.flags?.exerciseStreak || 0;
  const cash = state.finances.balance, sonu = cash + ay.income - ay.expenses;
  switch (id) {
    case "rest": return energy < 40 ? [100 - energy, soz(`Enerjin ${energy}, çok düşük.`, `Your energy is ${energy}, very low.`, `Masz tylko ${energy} energii.`)] : energy < 62 ? [58, soz("Yorulmuşsun, bir gün dinlen.", "You are tired. Take a day off.", "Jesteś w kratkę, odpocznij dzień.")] : [18, ""];
    case "quiet-evening": return energy < 70 ? [44, soz("Enerjini toplar, para istemez.", "It restores energy and costs nothing.", "Zbierzesz siły, nic nie kosztuje.")] : [16, ""];
    case "reset-routine": return stress > 60 ? [92, soz(`Stresin ${stress}, bir nefes al.`, `Your stress is ${stress}. Take a breath.`, `Stres ${stress}. Weź oddech.`)] : stress > 35 ? [56, soz("Stresin birikmeye başladı.", "Stress is starting to build up.", "Stres zaczyna się zbierać.")] : [12, ""];
    case "exercise": return health < 55 ? [78, soz(`Sağlığın ${health}, spor iyi gelir.`, `Your health is ${health}. Exercise will help.`, `Zdrowie ${health}. Ruch pomoże.`)] : streak >= 1 ? [57, soz("Üst üste yapıyorsun, bozma.", "You are on a streak. Keep it.", "Masz dobrą passę, trzymaj ją.")] : [34, soz("Sağlığını artırır, stresini azaltır.", "Better health, less stress.", "Więcej zdrowia, mniej stresu.")];
    case "body-care": return [84, soz("Bedeninde bakım isteyen bir sorun var.", "Your body needs attention.", "Twoje ciało wymaga opieki.")];
    case "parent-care": return [97, soz("Çocuğun bu hafta seni bekliyor.", "Your child is waiting for you this week.", "Dziecko czeka na ciebie w tym tygodniu.")];
    case "overtime": return sonu < 0 ? [90, soz("Ay sonuna paran yetmiyor.", "Your money will not last the month.", "Pieniędzy nie starczy do końca miesiąca.")] : cash < ay.expenses && energy > 45 ? [60, soz("Kenarda pek para yok.", "There is little put aside.", "Mało masz odłożone.")] : energy > 75 && stress < 40 ? [36, soz("Dinçsin, biraz para kazan.", "You are fresh. Earn a little.", "Masz siły, zarób trochę.")] : [10, ""];
    case "pocket-sell": return sonu < 0 ? [66, soz("Ay sonuna paran yetmiyor.", "Your money will not last the month.", "Pieniędzy nie starczy do końca miesiąca.")] : null;
    case "pocket-gold": return cash < 0 ? [74, soz("Kasan eksiye düştü.", "Your cash is below zero.", "Jesteś pod kreską.")] : null;
    case "pocket-family-debt": return cash < 0 ? [58, soz("Kasan eksiye düştü.", "Your cash is below zero.", "Jesteś pod kreską.")] : null;
    case "pocket-family-repay": return [55, soz("Annene borcun duruyor.", "You still owe your mother.", "Wciąż masz dług u mamy.")];
    case "budget-check": return sonu < 0 ? [46, soz("Giderin gelirini geçiyor.", "You spend more than you earn.", "Wydajesz więcej, niż zarabiasz.")] : null;
    case "family": { const w = gorusme(state, "anne"); return w >= 4 ? [62 + Math.min(20, w), soz(`${w} haftadır oturup konuşmadınız.`, `You have not sat down together for ${w} weeks.`, `Od ${w} tygodni nie siedzieliście razem.`)] : [30, soz("Evde keyifli bir akşam.", "A nice evening at home.", "Miły wieczór w domu.")]; }
    case "call-anne": { const w = gorusme(state, "anne"); return w >= 3 ? [48 + Math.min(20, w), soz(`${w} haftadır aramadın.`, `You have not called for ${w} weeks.`, `Nie dzwonisz od ${w} tygodni.`)] : null; }
    case "friend": { const w = gorusme(state, "mehmet"); return w >= 4 ? [50 + Math.min(20, w), soz(`${w} haftadır görüşmediniz.`, `You have not met for ${w} weeks.`, `Nie widzieliście się od ${w} tygodni.`)] : [26, ""]; }
    case "reconnect-mehmet": return [54, soz("Aranız açılmasın.", "Do not drift apart.", "Nie oddalajcie się od siebie.")];
    case "help-friend": return [40, soz("İşe başvuruyor, yardımın kalıcı bir iz bırakır.", "He is applying for a job. He will not forget your help.", "Stara się o pracę. Zapamięta twoją pomoc.")];
    case "partner-evening": return bag?.tension >= 35 ? [86, soz("Aranızda gerilim var.", "There is tension between you.", "Między wami jest napięcie.")] : [50, soz("Birlikte zaman iyi gelir.", "Time together does you good.", "Wspólny czas dobrze wam zrobi.")];
    case "partner-file": return [80, soz("Aranızda konuşulmamış bir ay var.", "There is an unspoken month between you.", "Macie za sobą przemilczany miesiąc.")];
    case "job-search": return !state.career.jobId && state.career.retirement?.status !== "retired" ? [82, soz("İşin yok, başvuru zamanı.", "You have no job. Time to apply.", "Nie masz pracy. Czas wysłać podania.")] : null;
    case "practice-skill": return state.career.performance < 60 ? [52, soz("İşteki notun düşük.", "Your rating at work is low.", "Masz słabe oceny w pracy.")] : energy > 60 ? [32, soz("Terfi için iyi bir adım.", "A good step towards promotion.", "Dobry krok do awansu.")] : null;
    case "home-routine": return [28, soz("Ev biraz toplansın.", "The house could use some order.", "Przyda się trochę porządku.")];
    case "peer-shift": return energy > 60 ? [38, soz("Kerem senden rica etti.", "Kerem asked you for it.", "Kerem cię o to poprosił.")] : null;
    case "march-overtime": return [70, soz("Kirana zam geldi.", "Your rent went up.", "Podnieśli ci czynsz.")];
    case "hatir-full": return [83, soz("Bu hafta zarf haftası.", "This is an envelope week.", "To tydzień kopert.")];
    case "asker-gitme": return [47, soz("Askerlik çağın geldi.", "You are of military age.", "Jesteś w wieku poborowym.")];
    case "icra-installment": return [88, soz("İcra dosyan açık.", "A debt enforcement file is open.", "Masz otwartą egzekucję.")];
    case "icra-pay": return cash > 0 ? [89, soz("İcra dosyan açık.", "A debt enforcement file is open.", "Masz otwartą egzekucję.")] : null;
    case "icra-evidence": return [76, soz("Önce dosyada ne yazdığına bak.", "First see what the file says.", "Najpierw zobacz, co jest w aktach.")];
    case "parent-plan": case "parent-budget": return [36, ""];
    default: return null;
  }
}

/** The strongest suggestions of the week, best first: [{ id, title, detail, neden }]. */
export function oneriler(state, limit = 3) {
  if (state.events?.active || state.lifetime?.death) return [];
  if (state.weekly.used >= getWeeklyActivityLimit(state)) return [];
  const ay = getMonthlySummary(state), out = [], raflar = {};
  for (const d of getAvailableDecisions(state)) {
    if (kararKarti(d.id).raf === "risk" || !canApplyDecision(state, d.id).ok) continue;
    const found = gerekce(state, d.id, ay);
    if (found) out.push({ id: d.id, title: d.title, detail: d.detail, neden: found[1], puan: found[0] + sira(state, d.id) });
  }
  out.sort((a, b) => b.puan - a.puan);
  // Three different kinds of week, not three ways to lie down.
  return out.filter((o) => { const raf = kararKarti(o.id).raf; raflar[raf] = (raflar[raf] || 0) + 1; return raflar[raf] <= (raf === "dosya" ? 1 : 2) || out.length <= limit; }).slice(0, limit);
}

/** A door that has opened: something worth a visit to another screen, or null. */
export function firsat(state) {
  if (state.lifetime?.death || state.career.retirement?.status === "retired") return null;
  const now = getJobById(state.career.jobId), busy = state.career.pendingJob;
  if (!busy) {
    const best = JOBS.filter((j) => (!j.since || state.time.year >= j.since) && j.id !== now?.id && isEligibleForJob(state, j).ok && j.salary > (now?.salary || 0) * 1.12).sort((a, b) => b.salary - a.salary)[0];
    if (best) return { git: "career", simge: "is", is: best };
  }
  return null;
}

// ---- the routine: last week's plan, one tap ----
const RUTIN = "tariklab.tc-sim.rutin.v1";
const depo = () => { try { return globalThis.localStorage; } catch { return null; } };
/** Remembered per save slot, beside the save and never inside it. */
export function rutinOku(slot) { try { const all = JSON.parse(depo()?.getItem(RUTIN) || "{}"); return Array.isArray(all[slot]) ? all[slot].filter((x) => typeof x === "string").slice(0, 8) : []; } catch { return []; } }
export function rutinYaz(slot, ids) { try { const store = depo(), all = JSON.parse(store?.getItem(RUTIN) || "{}"); store?.setItem(RUTIN, JSON.stringify({ ...all, [slot]: ids.filter((id) => !id.includes(":")).slice(0, 8) })); } catch { /* the routine then lasts for this visit only */ } }
/** The part of the routine that can still be done this week. */
export const rutinKalan = (state, ids) => ids.filter((id) => getAvailableDecisions(state).some((d) => d.id === id) && canApplyDecision(state, id).ok);
/** Applies the routine with the ordinary rules; stops at the first story that needs an answer. */
export function rutinUygula(state, ids) {
  const done = [];
  for (const id of ids) {
    if (state.events?.active || state.world?.scenario?.pendingEvent || isCriticalHealth(state) && id !== "rest") break;
    if (!getAvailableDecisions(state).some((d) => d.id === id) || !canApplyDecision(state, id).ok) continue;
    if (applyDecision(state, id).ok) done.push(id);
  }
  return done;
}
// Doors that close again by themselves: a call-up, a wedding envelope, a debt file, a rent rise, a child, a body that asks for care.
const SURELI = /^(?:asker-|hatir-|icra-|march-|parent-care$|partner-file$|body-care$)/;
/** Decisions of that kind which are open now. The month button compares them week by week. */
export const sureliKararlar = (state) => getAvailableDecisions(state).map((d) => d.id).filter((id) => SURELI.test(id) && canApplyDecision(state, id).ok);
/** Why the calendar should stop turning by itself; an empty string means it may go on. */
export function dur(state) {
  if (state.lifetime?.death) return "olum";
  if (state.world?.scenario?.pendingEvent || state.world?.scenario?.completed) return "donem";
  if (state.events?.active) return "olay";
  if (isCriticalHealth(state)) return "saglik";
  if (state.finances.balance < 0) return "para";
  return "";
}
