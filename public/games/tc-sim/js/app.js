import { bindScreenDrafts, clearScreenDrafts } from "./screen-drafts.js?v=10";
import { renderFiscalSocialSummary } from "./social-insurance.js?v=10";
import { MORTGAGE_TERMS, amortizedPayment, isAmortizingMortgage, debtBalance, mortgageDue, mortgageStatus, mortgageText } from "./mortgage.js?v=10";
import { bankText, renderBankHistory } from "./banks-presentation.js?v=10";
import { bankRecordText } from "./bank-record.js?v=10";
import { renderBankAccounts, bindBankAccounts, bankActionMessage } from "./bank-ui.js?v=10";

import { captureMonthlyWealth, renderMonthlyCashCard } from "./monthly-cash.js?v=10";
import {gameplayText,kardesinAdi,inboxCases,recentNotices,snapshotDecision,decisionFeedback} from './gameplay-language.js?v=10';
import {PLAYABLE_REGIONS,CITIES,currentDistrict,districtProfile,locationCosts,locationJobDelay,locationMoveQuote,getDistrict,locationRiskCopy,socialTravel} from './locations.js?v=10';
import {moveLocation,locationMoveAvailability,returnToFamilyArea} from './life.js?v=10';
import {renderRegionMap} from './region-map.js?v=10';
import { renderSemtEmlak, buyHolding, rentToLive, moveIntoHolding, sellHolding, leaveHoldingEmpty, letHolding, renovateHolding, openShop, tendShop, manageRentals, closeShop, sellShop, hireKalfa, fireKalfa } from "./quarters.js?v=10";
import { weddingQuote, weddingRecord, weddingPeriod, householdChoiceCost } from "./wedding-planning.js?v=10";
import { renderBodyVisual, bindBodyVisual } from "./body-visual.js?v=10";
import { EXCHANGE_ASSETS, exchangeQuote, exchangePortfolio, exchangeAvailability, tradeExchange } from './exchange.js?v=10';
import { gameDateLabel } from "./game-date.js?v=10";
import { snapshotJobStart, buildJobStartOutcome } from "./job-start-outcome.js?v=10";
import { renderJobStartOutcome, bindJobStartOutcome, jobOutcomeText } from "./job-start-outcome-ui.js?v=10";
import { bindLifeShell, parentOf, renderAreaBar, renderNavigation, renderTabs, restoreLastView, resetLifeShell, toggleMenu } from "./ui-shell.js?v=10";
import { binaAdi, ilanBinasi, mulkBinasi, oturulanBina } from "../ekran/bina.js?v=10";
import { evBagla, evEkrani, kimlik, ruhHali, yapragiKopar, yaprak } from "../ekran/ev.js?v=10";
import { kararlarHtml } from "../ekran/kararlar.js?v=10";
import { olayMetni } from "../ekran/metin.js?v=10";
import { olayBagla, olayHtml, olayKapanir, secimEtkileri } from "../ekran/olay.js?v=10";
import { arkaYuz, ayTakvimi } from "../ekran/arka-yuz.js?v=10";
import { dur, rutinKalan, rutinOku, rutinUygula, rutinYaz, sureliKararlar } from "../ekran/oner.js?v=10";
import { duvarRengi, evDonemi, evinTarifi, evTuru, fonYolu, sahne, sahneTercihi, sahneTercihiYaz, sahneYenile } from "../ekran/sahne.js?v=10";
import { etkiHtml, etkiler, kararKarti, yapildi } from "../ekran/karar.js?v=10";
import { ikon } from "../ekran/ikon.js?v=10";
import { yasamOzeti, yilKarari, yilSeridi } from "../ekran/yil.js?v=10";
import { sonBagla } from "../ekran/son.js?v=10";
import { acilisBagla, acilisDurdur, acilisHtml, kurulumHtml } from "../ekran/acilis.js?v=10";
import { kat, kunye, olcer, satir } from "../ekran/parca.js?v=10";
import { TELEFONDAN, bildirimler, hizliArama, telefonGovdesi, telefonHtml, telefonSimgesi, telefonTuru } from "../ekran/telefon.js?v=10";
import { SAATTEN, saatBagla, saatHtml } from "../ekran/saat.js?v=10";
import { kumarHtml } from "../ekran/kumar.js?v=10";
import { DILEKCELER, KURUMLAR, evatandasHtml } from "../ekran/evatandas.js?v=10";
import { omurCizgisi } from "../ekran/album.js?v=10";
import { olayYeri } from "./olay-yeri.js?v=10";
import { portre } from "../ekran/portre.js?v=10";
import { gorunumOf, yasOf } from "../ekran/gorunum.js?v=10";
import { paraDili, soz, tarihParca } from "../ekran/dil.js?v=10";
import { renderLifeStatus } from "./status-panel.js?v=10";
import { arrangeLifeDesk } from "./desk.js?v=10";
import { listeAra } from "../ekran/ara.js?v=10";
import { aracResmi, dukkanResmi, evResmi, isResmi, kartGorseli, okulResmi, sokakResmi, urunResmi } from "../ekran/resim.js?v=10";
import { adultChildSummary, adultEventContext, continueGeneration } from "./lifetime.js?v=10";
import {
  LIFESTYLE_TIERS, SUBSCRIPTIONS, DURABLES, VEHICLES, INVESTMENTS, MARKET, MARKET_OWNERSHIP, MARKET_SHELVES, marketShelfId, marketAvailableInYear,
  getWealthActionAvailability, applyWealthAction, netWorth, marketEffectText, durableBenefit, investmentPL, economyText,
} from "./wealth.js?v=10";
import { renderLifetimeTerminal, renderLineage } from "./lifetime-ui.js?v=10";
import { parenthoodSummary } from "./parenthood.js?v=10";
import { chooseIntimacy, intimacyAvailability } from "./intimacy.js?v=10";
import { BUSINESS_TYPES, CREDIT_OFFERS, businessTimeCost, normalizeBusiness, manageBusiness, creditOffer, businessAvailability, closeBusiness, creditAvailability, repayCredit, startBusiness, takeCredit } from "./bank-business.js?v=10";
import { getHouseholdSummary, getHouseholdFinance, HOUSEHOLD_CONVERSATIONS, householdConversationAvailable } from "./household.js?v=10";
import {
  WEEKS_PER_MONTH,
  BACKGROUND_OPTIONS,
  PRIORITY_OPTIONS,
  createNewGame,
  getTendencyLabel,
  getWeeklyActivityLimit,
  isCriticalHealth,
  setYearlyPriorities,
} from "./state.js?v=10";
import { getKnownOpenCases, getPlayerVisibleOpenCases } from "./calendar.js?v=10";
import { snapshotWeekState, summarizeWeek } from "./weekly-feedback.js?v=10";
import {
  getChoiceEffectSummary,
  EVENT_DEFINITIONS,
  getEventDefinition,
  requestHouseholdConversation,
  getEventChoiceAvailability,
  resolveEvent,
} from "./events.js?v=10";
import { advanceWeek, applyDecision, canApplyDecision, getAvailableDecisions } from "./time.js?v=10";
import { getBodyEventContext } from "./body-events.js?v=10";
import {
  getBodyRiskSummary,
  workRecoverySummary,
  isWorkRecovering,
  getKnownBodyConditions,
  getBodyCareContext,
} from "./body-systems.js?v=10";
import { clearSaves, loadGame, saveGame, listSlots, peekSlot, loadSlot, setActiveSlot, getActiveSlot } from "./save.js?v=10";
import {
  HOMES,
  JOBS,
  acceptJobOffer,
  enrollEducation,
  getEffectiveCommuteLoad,
  getCommuteExplanation,
  getHomeById,
  getJobById,
  getMonthlySummary,
  getMonthlyEmploymentIncome,
  getPlayerLifeStage,
  getRetirementEligibility,
  getRetirementIncomePreview,
  getMoveCost,
  moveHome,
  quitJob,
  stopEducation,
  PRIVACY_CONTEXT,
} from "./life.js?v=10";
import {
  EDUCATION_PATHS,
  JOB_FAMILY_LABELS,
  describeJobRequirements,
  getCareerBand,
  getEducationLevelLabel,
  getEducationProgress,
  getFamilyExperience,
  getFieldLabel,
  getIntensityLabel,
  getPathDurationWeeks,
  isEligibleForJob,
} from "./education.js?v=10";
import { PRESENT_DAY_ERA_ID, getEraById } from "./eras.js?v=10";
import { PHONE_APPS, getNavigationTarget, screenTitle, screenFromLocation } from "./navigation.js?v=10";
import { daramcikAct, daramcikSicili, localize as localizeDaramcik, processDaramcikWeek, renderDaramcikShelf } from "./daramcik-tc.js?v=10";
import {
  RELATIONSHIP_STAGES,
  applySocialAction,
  getAvailableSocialActions,
  getOpenSocialCase,
  getPerson,
  getPersonalDebt,
  getRelationship,
  getRelationshipStage,
  resolvePersonalDebt,
} from "./social.js?v=10";
import { kardesiAyir } from "./life-echo-events.js?v=10";
import { getRelationshipContext } from "./depth2-systems.js?v=10";
import { getReputationContext, getSocialDistanceContext } from "./depth3-systems.js?v=10";
import { renderHelpModal } from "./help.js?v=10";
import { LIFE_ARC_LABELS, LIFE_DEPTH_EVENTS, economyCausality, refreshLifeArcs } from "./life-depth.js?v=10";
import { DOMAIN_LABEL, STREAK_PAYOFF, decisionTags, weekPlan } from "./decision-network.js?v=10";
import { actorVoiceLine } from "./life-content.js?v=10";
import { HISTORICAL_END_DATE, resolveScenarioChoice } from "./historical-scenarios.js?v=10";
import { ECONOMY_SOURCE, economyYear, formatPeriodMoney, periodEconomyNote, periodContext, WAGE_HISTORY_SOURCE } from "./period-economy.js?v=10";

const app = document.querySelector("#app");

// This app rebuilds app.innerHTML from Turkish templates on every render(), so
// the site-wide EN phrase pass (which only walks the DOM once at page boot)
// never sees post-boot content. Re-running it after each render is what makes
// EN mode reach navigation/buttons/modals instead of only the very first paint.
function applyLangPhrases() {
  if (window.tlabI18n?.contentLang?.() === "en") window.tlabI18n.applyPhrases(app);
}

// window.confirm() dialogs are native browser chrome, invisible to the DOM
// phrase walker - they need an explicit EN string for critical destructive
// actions (generation succession, quitting education, wiping the save).
function confirmText(tr, en) {
  if (window.tlabI18n?.contentLang?.() !== "en") return tr;
  return window.tlabI18n.localize ? window.tlabI18n.localize(tr, en) : en;
}

let state = null;
let notice = "";
// Ephemeral presentation only: no replay or marker is written to a save.
let jobStartOutcome = null;
let jobOutcomeNotice = "";
let jobOutcomeFresh = false;
let jobOutcomeEmphasis = false;
let jobOutcomeSettled = false;
let saveStatus = "";
let activeView = "dashboard";
function routeWindow() {
  try { if (window.self !== window.top && window.parent.location.origin === window.location.origin) return window.parent; } catch { /* Cross-origin embedding uses its own history. */ }
  return window;
}
function requestedScreen() { return screenFromLocation(routeWindow().location) || screenFromLocation(window.location); }
function navigateScreen(target, record = true) {
  target = getNavigationTarget(target);
  if (!target) return;
  const changed = activeView !== target;
  if (target !== "people") personSheet = false;
  activeView = target;
  const host = routeWindow();
  if (record && changed && host.history && host.location) {
    const url = new URL(host.location.href); url.hash = `screen=${target}`;
    host.history.pushState(null, "", url);
  }
  notice = ""; render();
  if (document.scrollingElement) document.scrollingElement.scrollTop = 0;
}

// Alışveriş rafı yalnız ekran durumudur; kayda yazılmaz. Eski "market" görünüm kimliği durur.
let marketShelf = "gunluk";
let drawnView = "";
// Ephemeral presentation state; never added to game state or saves.
let selectedBodyRegion = "chest";
let selectedDistrictId = null;
let selectedPersonId = "mehmet";
// A person opens as a sheet over the list, inside the telephone.
let personSheet = false;
// Haftanın başındaki durum. Yalnız bu oturumda, bellekte tutulur; save'e yazılmaz.
let weekStartSnapshot = null;
// The torn leaf: what the last week changed, for this visit only.
let lastWeek = null;
let openPaper = "";
// Nasıl Oynanır modalı yalnız görüntü durumudur; save/state'e hiç yazılmaz.
let helpOpen = false;
let startLoadResult = null;
// The opening screen used to open directly on a nine-field character form
// with no title card or premise in front of it — the most "raw HTML form"
// first impression in the whole catalog. This just gates that same form,
// unchanged, behind one editorial step; returning-player slots/continue
// stay on the front step since resuming a life is not character creation.
let showCreationForm = false;
function freshScenarioSeed() {
  const values = new Uint32Array(1);
  if (window.crypto?.getRandomValues) window.crypto.getRandomValues(values);
  return values[0] || (Date.now() >>> 0) || 1;
}

const money = (value) => paraDili(formatPeriodMoney(value, economyYear(state), state?.time?.date));
function periodText(value) {
  const raw = String(value);
  if (!state) return raw;
  return raw.replace(/₺\s?(-?\d+(?:[.,]\d+)*)/g, (original, digits) => {
    const amount = Number(digits.replace(/\./g, "").replace(",", "."));
    return Number.isFinite(amount) ? paraDili(formatPeriodMoney(amount, economyYear(state), state.time.date)) : original;
  });
}
const escapeText = (value) =>
  periodText(value).replace(
    /[&<>'"]/g,
    (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" })[char],
  );

const outcomeText = (tr, en) => jobOutcomeText(window.tlabI18n?.getLang?.() || "tr", tr, en);

function presentDecision(action){
 captureMonthlyWealth(state, netWorth(state));
 const before=snapshotDecision(state),result=action();
 return {...result,message:decisionFeedback(before,state,result,money)};
}

function renderResult(fallback = "") {
  return jobStartOutcome ? "" : `<p class="result" role="status">${escapeText(gameplayText(notice || fallback))}</p>`;
}

function renderJobResult() {
  return renderJobStartOutcome({ ...jobStartOutcome, jobTitle: phraseText(jobStartOutcome.jobTitle) }, {
    t: outcomeText, money, announce: jobOutcomeFresh, settled: jobOutcomeSettled,
    emphasize: jobOutcomeEmphasis && !window.matchMedia?.("(prefers-reduced-motion: reduce)").matches,
  });
}

function renderIcraEvidence(item) {
  const e=item.type==="icra" ? item.payload?.evidence : null;
  if(!e)return "";
  return `<span data-icra-evidence><b>Dosya delili</b> · <span>Talep kalanı:</span> ${money(item.payload.owed || 0)} · <span>İnceleme anındaki kaynak:</span> ${e.backing===null ? "<span>Kaynak kayıt doğrulanamadı</span>" : money(e.backing)}</span>`;
}

function openCaseLabel(item) {
  if (item.type === "partner-month") return "Partnerin görünmeyen ayı";
  if (item.type === "criminal-hearing") return "Ceza dosyası duruşması";
  if (item.type === "risk-dosya") return "Polis / mahkeme dosyası";
  if (item.type === "icra" && item.payload?.stage === "wage") return item.payload.wage?.compulsory ? "İcra: cebrî maaş haczi" : "İcra: maaştan tahsilat";
  if (item.type === "icra") return item.payload?.stage === "court" ? "İcra: mahkeme incelemesi" : "İcra yazısı";
  if (item.type === "esnaf-dosya") return "Tezgâh denetim notu";
  if (item.type === "adult-child")
    return `${state.parenthood.children.find((c) => c.id === item.payload.childId)?.name || "Yetişkin çocuk"} ile yetişkinlik görüşmesi`;
  if (item.type === "parenting-followup")
    return (
      {
        planning: "Çocuk planını görüşme",
        preparation: "Doğum hazırlığı",
        birth: "Doğum zamanı",
        care: "Bakım düzenini görüşme",
        budget: "Çocuk giderlerini görüşme",
        support: "Aile desteğini görüşme",
        housing: "Çocuk için yaşam alanı",
      }[item.payload?.kind] || "Aile görüşmesi"
    );
  if (item.type === "household-followup")
    return (
      {
        cohabitation: "Ortak ev kararı",
        adjustment: "Ev sorumluluklarını görüşme",
        marriage: "Evlilik kararı",
        engagement: "Nişan hazırlığı",
        honeymoon: "Balayı kararı",
        family: "Aileyle ortak yaşam görüşmesi",
        settlement: "Ayrılık sonrası görüşme",
        planning: "Ortak niyetleri görüşme",
      }[item.payload?.kind] || "Ortak yaşam görüşmesi"
    );
  if (item.type === "health-followup") return "Planlanan beden takibi";
  if (item.type === "job-start") return "İş başlangıcı";
  if (item.type === "social-obligation") return "Verilen yardım sözü";
  if (item.type === "friend-loan") return "Mehmet'e verilen borç";
  if (item.type === "personal-debt") {
    const person = getPerson(state, item.payload?.personId);
    return person ? `${person.name} sana borçlu` : "Bir arkadaş sana borçlu";
  }
  if (item.type === "social-followup") return "Bekleyen sosyal mesele";
  if (item.type === "depth2-followup") {
    const labels = {
      career_promotion: "Terfi değerlendirmesi",
      family_expectation: "Aile sorumluluğu",
      money_relief: "Geçici borç geri ödemesi",
      education_window: "Eğitim kayıt kararı",
      midlife_family_obligation: "Aileye ayrılan zaman",
      retirement_transition: "Emeklilik kararı",
    };
    return labels[item.payload?.kind] || "Bekleyen yaşam kararı";
  }
  if (item.type === "favor-obligation") return "Verilen iyiliğin karşılığı";
  if (item.type === "depth3-followup")
    return item.payload?.networkType === "network_referral_followup"
      ? "İş bağlantısı görüşmesi"
      : "Bekleyen çevre fırsatı";
  return "Bekleyen mesele";
}

const BODY_AXIS_LABELS = { energy: "Enerji", stress: "Stres", health: "Sağlık" };

/** Older lives may carry fractions of a point from the neighbourhood; they are read as whole ones. */
function tamSayi(life) {
  for (const key of ["energy", "stress", "health"]) if (Number.isFinite(life.health?.[key])) life.health[key] = Math.round(life.health[key]);
  return life;
}
function describeWeeklyChange(change) {
  if (change.kind === "money")
    return `Para: ${change.amount >= 0 ? "+" : ""}${money(change.amount)}`;
  if (change.kind === "body")
    return `${BODY_AXIS_LABELS[change.axis]}: ${change.from} → ${change.to}`;
  if (change.kind === "age") return `${change.age} yaşına girdin.`;
  if (change.kind === "education")
    return `Eğitim seviyen değişti: ${getEducationLevelLabel(change.level)}`;
  if (change.kind === "relationship") {
    const person = getPerson(state, change.personId);
    const name = person ? person.name : "Biri";
    if (change.axis === "closeness")
      return `${name} ile yakınlığın ${change.direction === "up" ? "arttı" : "azaldı"}.`;
    if (change.axis === "trust")
      return `${name} sana daha ${change.direction === "up" ? "çok" : "az"} güveniyor.`;
    return `${name} ile aranda gerilim ${change.direction === "up" ? "arttı" : "azaldı"}.`;
  }
  if (change.kind === "obligation") return `Yeni bir mesele: ${openCaseLabel(change.case)}`;
  if (change.kind === "housing") return `Yaşam yerin değişti: ${getHomeById(change.homeId).title}`;
  return "";
}

function weeksAgoLabel(week) {
  const diff = state.time.absoluteWeek - week;
  if (diff <= 0) return "Bu hafta";
  if (diff === 1) return "1 hafta önce";
  return `${diff} hafta önce`;
}

function weeksAheadLabel(week) {
  const diff = week - state.time.absoluteWeek;
  if(diff<0)return `${-diff} haftadır bekliyor`;
  if (diff === 0) return "Bu hafta";
  if (diff === 1) return "1 hafta içinde";
  return `${diff} hafta içinde`;
}

function currentCommuteExplanation() {
  if (state.career.retirement?.status === "retired")
    return {
      label: "Emekli — iş ulaşımı yok",
      detail: "Emeklilikten sonra haftalık işe gidiş yükü uygulanmaz.",
    };
  return getCommuteExplanation(state.household.homeId, state.career.jobId, state);
}

function getAllPersonalDebts() {
  return state.people
    .map((person) => ({ person, debt: getPersonalDebt(state, person.id) }))
    .filter((entry) => entry.debt);
}

function persist(message = "Otomatik kaydedildi.") {
  const result = saveGame(localStorage, state);
  saveStatus = result.ok ? `${message} (${Math.ceil(result.bytes / 1024)} KB)` : result.message;
  return result;
}

function startScreen(loadResult) {
  resetLifeShell();
  const languageHost = document.querySelector("#tc-sim-language");
  if (languageHost) languageHost.hidden = false;
  startLoadResult = loadResult;
  const slots = listSlots(localStorage);
  const active = getActiveSlot(localStorage);
  app.innerHTML = showCreationForm ? kurulumHtml({ slots, active, seed: freshScenarioSeed() }) : acilisHtml({ slots, active, sonuc: loadResult });
  document.documentElement?.classList?.toggle("embedded", window.self !== window.top);
  applyLangPhrases();

  document.querySelectorAll("[data-slot]").forEach((button) => {
    button.addEventListener("click", () => {
      const slot = Number(button.getAttribute("data-slot"));
      const result = loadSlot(localStorage, slot);
      startScreen(result);
    });
  });

  document.querySelector("#continue-game")?.addEventListener("click", () => {
    acilisDurdur();
    state = tamSayi(kardesiAyir(loadResult.state));
    activeView = requestedScreen() || restoreLastView(localStorage, getNavigationTarget);
    notice = loadResult.source === "backup" || loadResult.migrated ? loadResult.message : "";
    saveStatus = loadResult.source === "backup" ? "Yedekten devam ediliyor." : "Kayıt hazır.";
    weekStartSnapshot = null;
    lastWeek = null; openPaper = "";
    render();
  });
  document.querySelector("#show-creation-form")?.addEventListener("click", () => {
    showCreationForm = true;
    startScreen(loadResult);
  });
  document.querySelector("#back-to-intro")?.addEventListener("click", () => {
    showCreationForm = false;
    startScreen(loadResult);
  });
  acilisBagla(app, { life: loadResult.ok ? loadResult.state : null });
  document.querySelector("#new-game-form")?.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const eraId = data.get("eraId") || PRESENT_DAY_ERA_ID;
    if (Number(data.get("slot"))) setActiveSlot(localStorage, Number(data.get("slot")));
    state = createNewGame({
      name: data.get("name"),
      gender: data.get("gender"),
      profile: data.get("profile"),
      familyBackground: data.get("familyBackground"),
      economicBackground: data.get("economicBackground"),
      educationBackground: data.get("educationBackground"),
      socialBackground: data.get("socialBackground"),
      familyType: data.get("familyType"),
      militaryApplicable: data.get("militaryApplicable") === "true",
      eraId,
      seed: eraId === "1980s" ? (Number(data.get("scenarioSeed")) || (Date.now() >>> 0)) : (Date.now() >>> 0),
    });
    kardesiAyir(state);
    showCreationForm = false;
    acilisDurdur();
    notice = "Yeni hayat başladı.";
    weekStartSnapshot = null;
    lastWeek = null; openPaper = "";
    persist("İlk kayıt oluşturuldu.");
    render();
    // The form is long, so the player scrolls down to start; without this the
    // new life opened scrolled past its status strip and week controls.
    if (document.scrollingElement) document.scrollingElement.scrollTop = 0;
  });
}

function weeksSinceContact(person) {
  return Math.max(0, state.time.absoluteWeek - person.social.lastMeaningfulContactWeek);
}

function renderRelationshipMetrics(person) {
  const relationship = getRelationship(state, person.id);
  return `<div class="bag-olcu">${olcer("Yakınlık", relationship.closeness)}${olcer("Güven", relationship.trust)}${olcer("Gerilim", relationship.tension, { kotu: relationship.tension >= 45 })}</div>`;
}

function personStageLabel(personId) {
  if (personId === state.social.currentPartnerNpcId) return getHouseholdSummary(state).status;
  if (
    getPerson(state, personId)?.social.romanceStatus === "none" &&
    state.household.history?.some(
      (entry) => entry.kind === "divorce" && entry.personId === personId,
    )
  )
    return "Eski eş";
  return RELATIONSHIP_STAGES[getRelationshipStage(state, personId)];
}

/** Who sits in the living room is not somebody "last seen 40 weeks ago". */
const ayniEv = (person) => !["cell", "barrack"].includes(evTuru(state)) && evinTarifi(state).people.some((p) => p.id === person.id);
/** People are met on their own card: a face first, numbers after. */
function personRow(person, attribute) {
  const age = yasOf(state, person.id), gap = weeksSinceContact(person), closeness = Number.isFinite(state.relationships[person.id]) ? state.relationships[person.id] : 44;
  const last = person.deceased ? soz("Aramızdan ayrıldı", "Passed away", "Zmarł(a)") : gap === 0 ? soz("Bu hafta görüştünüz", "You met this week", "Widzieliście się w tym tygodniu") : ayniEv(person) ? soz("Aynı evdesiniz", "You live together", "Mieszkacie razem") : soz(`${gap} hafta önce görüştünüz`, `You met ${gap} weeks ago`, `Ostatnio ${gap} tyg. temu`);
  return `<button type="button" class="person-select ${person.id === selectedPersonId ? "is-current" : ""}" ${attribute}="${person.id}"><span class="vesika">${portre(gorunumOf(state, person.id))}</span><span><strong>${escapeText(person.name)}${age ? `, ${age}` : ""}</strong><small>${last}</small></span><b>${escapeText(personStageLabel(person.id))}<i class="yakinlik" style="--v:${closeness}%"></i></b></button>`;
}

function renderPeopleScreen() {
  const selected = getPerson(state, selectedPersonId) || state.people[0];
  selectedPersonId = selected.id;
  const openCase = getOpenSocialCase(state, selected.id), actions = getAvailableSocialActions(state, selected.id), memories = selected.memories.slice(-5).reverse(), age = yasOf(state, selected.id);
  const milestone = selected.lifeMilestones?.filter((item) => selected.knownMilestones?.includes(item.id)).at(-1);
  const voice = actorVoiceLine(selected.id, window.tlabI18n?.contentLang?.() === "en");
  const notes = [getSocialDistanceContext(state, selected.id), ...(milestone ? [`Bilinen gelişme: ${milestone.text}`] : []), ...getRelationshipContext(state, selected.id)];
  return screenHead("people") + `<div class="social-layout"><section class="people-directory" aria-label="Önemli kişiler">${[...state.people].sort((a, b) => Number(Boolean(a.deceased)) - Number(Boolean(b.deceased))).map((person) => personRow(person, "data-person")).join("")}</section>
    <section class="person-detail ${personSheet ? "is-open" : ""}"${personSheet ? ' role="dialog" aria-modal="true"' : ""} aria-label="${escapeText(selected.name)}"><button type="button" class="kapat" id="kisi-kapat" aria-label="${soz("Listeye dön", "Back to the list", "Wróć do listy")}">×</button>
      <div class="kisi-ust"><span class="vesika">${portre(gorunumOf(state, selected.id), { ruh: selected.social.tension >= 45 ? "gergin" : "iyi" })}</span><div><h2>${escapeText(selected.name)}${age ? `, ${age}` : ""}</h2><p>${escapeText([...new Set([personStageLabel(selected.id), selected.relationType])].filter(Boolean).join(", "))}</p>${openCase ? `<p><b>${Math.max(0, openCase.dueWeek - state.time.absoluteWeek)} hafta içinde açık söz</b></p>` : ""}</div></div>
      ${voice ? `<p class="person-voice">${escapeText(voice)}</p>` : ""}${renderRelationshipMetrics(selected)}
      <div class="social-actions">${actions.map((action) => `<button class="button decision" data-social-action="${action.id}" data-person-id="${selected.id}" ${action.availability.ok ? "" : "disabled"} title="${escapeText(action.availability.reason || "")}"><strong>${escapeText(action.title)}</strong>${action.availability.ok ? `<span class="etkiler">${etkiHtml(etkiler(action.detail), money, 4)}</span>` : `<small>${escapeText(action.availability.reason || action.detail)}</small>`}</button>`).join("")}</div>${renderResult("Bir sosyal etkileşim haftalık zaman ve odak kullanır.")}
      ${selected.id === state.social.currentPartnerNpcId ? renderHouseholdContext() : ""}${kat(soz("Aranızda ne var?", "What is between you?", "Co jest między wami?"), notes.filter(Boolean).map((note) => `<p class="context-note">${escapeText(note)}</p>`).join(""), { simge: "kalp" })}
      ${kat(soz("Ortak anılar", "Shared memories", "Wspólne wspomnienia"), `<div class="person-memories">${memories.length ? memories.map((memory) => `<p><span>${memory.year}</span>${escapeText(gameplayText(memory.text))}</p>`).join("") : `<p class="empty">Henüz ortak bir anı yok.</p>`}</div>`, { simge: "fotograf", sayi: selected.memories.length, acik: memories.length > 0 })}</section></div>`;
}

function renderParenthoodContext() {
  const context = parenthoodSummary(state);
  const lines = [
    context.pregnancy,
    ...context.children,
    ...adultChildSummary(state).map((c) => c.text),
    context.care,
  ].filter(Boolean);
  return lines.length ? `<p class="context-note">${lines.map(escapeText).join("<br>")}</p>` : "";
}

function renderHouseholdContext() {
  const context = getHouseholdSummary(state);
  if (!context.partnerName) return renderParenthoodContext();
  return `<p class="context-note">${escapeText(context.partnerName)} · ${escapeText(context.status)} · ${escapeText(context.residence)}${context.space ? `<br>${escapeText(context.space)}` : ""}${context.familyPlanning ? `<br>${escapeText(context.familyPlanning)}` : ""}</p>${renderParenthoodContext()}`;
}

function renderMarriagePlanning() {
  if (!state.social.currentPartnerNpcId) return "";
  const record = weddingRecord(state), union = state.household.union;
  const familyLabels = { support: "Destekliyor", reserved: "Temkinli", objection: "Çekinceleri var" };
  const shared = getHouseholdFinance(state);
  const debt = state.wealth?.debts?.find(item => item.id === record?.loanId);
  const conversations = HOUSEHOLD_CONVERSATIONS.filter(item => householdConversationAvailable(state, item.id));
  const planning = !union.marriedSince ? `<details><summary>Evlilik bütçesini karşılaştır</summary><p class="context-note">${escapeText(weddingPeriod(state).text)} Tutarlar dönem ölçeğindeki oyun bütçesidir; gerçek bir mekân teklifi değildir.</p><div class="option-grid">${["confirm", "community", "wedding", "financed"].map(style => {
    const q = weddingQuote(state, style);
    return `<article class="option-card"><h3>${q.label}</h3><p>${q.guests ? `${q.guests} davetli` : "Düğün zorunlu değil"}</p>${q.lines.filter(item => item.amount).map(item => `<p>${item.label}: <strong>${money(item.amount)}</strong></p>`).join("")}<p>Toplam ${money(q.gross)} · Aile katkısı ${money(q.familyContribution)}</p><p>Peşin ihtiyaç: <strong>${money(q.cashNeeded)}</strong></p>${q.credit ? `<p>Kredi ${money(q.credit.cash)}; toplam geri ödeme ${money(q.credit.total)}, ${q.credit.months} ay × ${money(Math.ceil(q.credit.total / q.credit.months))}. Bankanın gelir koşulları geçerlidir.</p>` : ""}<small>Takı ve nakit hediyesi önceden bütçeye sayılmaz.</small></article>`;
  }).join("")}</div></details>` : "";
  return `<section class="panel"><div class="panel-head"><div><p class="eyebrow">BİRLİKTE HAYAT</p><h2>İkinizin planı</h2></div></div>${record?.familiesMet ? `<p>Ailen: ${familyLabels[record.familyView]} · Partnerinin ailesi: ${familyLabels[record.partnerFamilyView]}. Son karar ikinize ait.</p>` : `<p>Ailelerle tanışma isteğe bağlı. Nikâh için düğün yapmak veya önceden birlikte yaşamak şart değil.</p>`}${record?.settledWeek ? `<p>Evlilik hazırlığı ${money(record.gross)} · Aile desteği ${money(record.familyContribution)} · Nakit hediye ${money(record.cashGift)}${record.goldGift ? ` · ${record.goldGift} çeyrek altın Finans portföyünde` : ""}.</p>` : ""}${union.cohabitingSince ? `<p>Ortak ev: aylık ek gider ${money(shared.householdExtra)}, partner katkısı ${money(shared.partnerContribution)}.</p>` : ""}${debt ? `<p>Düğün için kullanılan kredinin kalan borcu ${money(debt.principal)}; aylık taksit ${money(Math.min(debt.principal,debt.monthlyPayment))}. Ayrılık borcu silmez.</p>` : ""}<div class="social-actions">${conversations.map(item => `<button class="button decision" data-household-conversation="${item.id}"><strong>${item.label}</strong><small>Görüşmeyi aç; kararın maliyetini görüp seç.</small></button>`).join("")}</div>${planning}</section>`;
}

function renderAdultChoices() {
  const partner = state.social.currentPartnerNpcId && getPerson(state, state.social.currentPartnerNpcId);
  if (!partner || state.player.age < 18) return "";
  const choices = [
    ["talk", "Sınırları ve korunmayı konuş", "Seks zorunlu değil; ikinizin de isteği ve sınırları önce gelir."],
    ["condom", "Kondomla seks", "Karşılıklı rıza · kondom gideri · yakınlık ve güven."],
    ["without_condom", "Kondomsuz seks", "Karşılıklı rıza · gebelik olasılığı; sonucu dört hafta sonra öğrenirsin."],
  ];
  return `<section class="panel adult-choice-panel"><div class="panel-head"><div><p class="eyebrow">YETİŞKİN HAYATI · 18+</p><h2>${escapeText(partner.name)} ile yakınlık</h2></div></div><p>Bu kararlar açık yetişkin ilişkisinde, karşılıklı rıza ve güven olduğunda kullanılabilir. Yakınlık istememek de geçerli bir seçimdir.</p><div class="adult-choice-grid">${choices.map(([id, title, detail]) => { const availability = intimacyAvailability(state, id); return `<button class="button decision" data-intimacy-choice="${id}" ${availability.ok ? "" : "disabled"} title="${escapeText(availability.reason || "")}"><strong>${escapeText(title)}</strong><small>${escapeText(detail)}</small></button>`; }).join("")}</div><p class="context-note">Gebelik dalı oyunun kurgu mekaniğidir; gerçek korunma etkinliği veya sağlık tavsiyesi değildir.</p></section>`;
}

function renderRelationshipsOverview() {
  const partner = state.social.currentPartnerNpcId ? getPerson(state, state.social.currentPartnerNpcId) : null;
  const attention = [...state.people].filter((person) => !person.deceased).sort((a, b) => b.social.tension + weeksSinceContact(b) - (a.social.tension + weeksSinceContact(a)))[0] || state.people[0];
  const knownCases = getKnownOpenCases(state), personalDebts = getAllPersonalDebts(), obligationCount = knownCases.length + personalDebts.length;
  const recentDevelopments = state.people.flatMap((person) => person.memories.map((memory) => ({ person, memory }))).sort((a, b) => b.memory.year - a.memory.year || b.memory.week - a.memory.week).slice(0, 6);
  const knownSecrets = (state.secrets || []).filter((secret) => secret.knownBy?.includes("player") && secret.status !== "resolved");
  const close = state.people.filter((person) => person.roleId === "family" || person.id === partner?.id), circles = { family: "Aile", professional: "İş", friends: "Arkadaşlar", acquaintances: "Tanıdıklar" };
  return screenHead("relationships") + kunye({ yuz: partner ? portre(gorunumOf(state, partner.id)) : portre(gorunumOf(state, attention.id), { ruh: attention.social.tension >= 40 ? "gergin" : "dusuk" }), baslik: partner ? `${escapeText(partner.name)}` : soz("Sevgilin yok", "You are single", "Jesteś w pojedynkę"), alt: partner ? escapeText(getHouseholdSummary(state).status) : `${escapeText(attention.name)}: ${attention.social.tension >= 40 ? "Gerilim yükselmiş" : `${weeksSinceContact(attention)} haftadır anlamlı temas yok`}` }) + `
    ${renderHouseholdContext()}
    <section class="panel"><div class="panel-head"><h2>${soz("Ailen", "Your family", "Twoja rodzina")}</h2></div>${close.map((person) => personRow(person, "data-open-person")).join("")}</section>
    ${renderMarriagePlanning()}
    ${renderAdultChoices()}
    <section class="panel"><div class="panel-head"><h2>Sözler ve borçlar</h2><span>${obligationCount}</span></div>${obligationCount ? `${knownCases.map((item) => `<p class="open-case"><b>${escapeText(openCaseLabel(item))}</b><span>${escapeText(weeksAheadLabel(item.dueWeek))}</span></p>`).join("")}${personalDebts.map(alacakSatiri).join("")}` : `<p class="empty">Şu anda açık bir sosyal mesele yok.</p>`}</section>
    <section class="panel"><div class="panel-head"><h2>Yakın zamanda olanlar</h2></div><div class="history">${recentDevelopments.length ? recentDevelopments.map(({ person, memory }) => `<div class="memory"><strong>${escapeText(person.name)}</strong> · ${escapeText(gameplayText(memory.text))}</div>`).join("") : `<p class="empty">Henüz kayda değer bir gelişme yok.</p>`}</div></section>
    ${kat("Bildiklerin", knownSecrets.map((secret) => `<p class="open-case"><b>${escapeText(secret.summary)}</b><span>${secret.status === "exposed" ? "Paylaşıldı" : "Sende kaldı"}</span></p>`).join(""), { simge: "kilit", sayi: knownSecrets.length })}
    ${kat("Hayatındaki farklı bakışlar", Object.entries(circles).map(([circle, label]) => `<p class="open-case"><b>${label}</b><span>${escapeText(getReputationContext(state, circle).label)}</span></p>`).join(""), { simge: "yildiz" })}
    ${kat("Çevrenden haberler", (state.comparisonCircle?.peers || []).map((peer) => `<p class="open-case"><b>${escapeText(peer.name)} · ${escapeText(peer.relation)}</b><span>${escapeText(peer.status)}</span></p>`).join("") || `<p class="empty">Henüz çevrenden haber yok.</p>`, { simge: "mesaj" })}
    ${kat(soz("Bütün çevren", "Everybody you know", "Wszyscy znajomi"), state.people.filter((person) => !close.includes(person)).map((person) => personRow(person, "data-open-person")).join(""), { simge: "insanlar", sayi: state.people.length - close.length })}`;
}

function renderAgenda() {
  const active = state.events.active ? getEventDefinition(state.events.active.eventId) : null;
  const latestMemory = state.memories.at(-1);
  if (active) {
    return `<p class="agenda-title">${escapeText(eventTitle(active))}</p><p>Bu konuda karar vermen gerekiyor. Açık olayın seçeneklerini okuyup sana uygun olanı seç.</p><span class="agenda-status">Önce bu karar</span>`;
  }
  if (notice) {
    return `<p class="agenda-title">Son gelişme</p><p>${escapeText(gameplayText(notice))}</p><span class="agenda-status">${escapeText(gameDateLabel(state))} · ${state.time.weekOfMonth}. hafta</span>`;
  }
  if (latestMemory) {
    return `<p class="agenda-title">Hayat kaydı</p><p>${escapeText(latestMemory.text)}</p><span class="agenda-status">${latestMemory.year}</span>`;
  }
  return `<p class="agenda-title">Sakin başlangıç</p><p>Hayatın ilk kararlarını vermek için bu haftayı kullan.</p><span class="agenda-status">Gündem açık</span>`;
}

function renderInbox() {
  const cases = inboxCases(state);
  // The same quiet week does not need eight lines: it is told once, with how often it happened.
  const akis = new Map(), sonuncu = recentNotices(state, [!state.events.active && !notice ? state.memories.at(-1)?.text : null, notice])[0];
  for (const memory of state.memories.slice(-60).reverse()) {
    if (!akis.size && sonuncu && memory !== sonuncu) continue;
    const text = gameplayText(memory.text), row = akis.get(text);
    if (row) { row.n += 1; row.ilk = memory.year; } else akis.set(text, { n: 1, ilk: memory.year, son: memory.year });
  }
  return screenHead("inbox") + `<div class="inbox-layout"><div><section class="panel"><div class="panel-head"><h2>Bekleyen sonuçlar</h2><span>${cases.length}</span></div>${cases.length ? cases.map(({item,label,next}) => `<p class="open-case"><b>${escapeText(label)} · ${escapeText(openCaseLabel(item))}</b><span>${escapeText(next)}</span>${renderIcraEvidence(item)}</p>`).join("") : `<p class="empty">Şimdilik bekleyen mesele yok. Haftalık kararlarını rahatça verebilirsin.</p>`}</section><section class="panel"><div class="panel-head"><h2>Bu haftanın gündemi</h2></div>${renderAgenda()}${state.events.active ? `<p class="context-note">Açık olay seçimleri ekranda görünüyor; karar vermeden hafta ilerlemez.</p>` : ""}</section></div><section class="panel"><div class="panel-head"><h2>Hayat akışı</h2></div>${akis.size ? [...akis].slice(0, 10).map(([text, row]) => `<p class="memory">${escapeText(text)}${row.n > 1 ? ` <b class="kez">×${row.n}</b>` : ""} <small>${row.ilk === row.son ? row.son : `${row.ilk}–${row.son}`}</small></p>`).join("") : `<p class="empty">İlk adımını attığında burada hikâyen oluşacak.</p>`}</section></div>`;
}

function lifeLabel(value) {
  return ["Çok düşük", "Düşük", "Orta", "Yüksek", "Çok yüksek"][Math.min(4, value)] || "Düşük";
}

function bodyRiskText() {
  const recovery = workRecoverySummary(state, window.tlabI18n?.getLang?.() || "tr");
  if (recovery) return recovery;
  if (isCriticalHealth(state))
    return "Sağlığın kritik: bu hafta en fazla üç hafif işe zaman ayırabilirsin; ek mesai güvenli değil. Dinlen ve toparlan.";
  if (state.health.energy <= 45 && getEffectiveCommuteLoad(state) >= 2)
    return "Düşük enerji, yüksek ulaşım yüküyle birlikte yol yorgunluğu olayını açabilir.";
  if (state.health.stress >= 70) return "Yüksek stres yorgunluk uyarısı doğurabilir.";
  if (state.health.stress >= 65 && getJobById(state.career.jobId)?.load >= 3)
    return "Yoğun iş ve stres birlikte iş baskısı olayı doğurabilir.";
  const longTerm = getBodyRiskSummary(state);
  if (longTerm && !longTerm.includes("yönetilebilir")) return longTerm;
  if (state.player.age >= 65)
    return "İleri yaşta haftalık toparlanma daha yavaş; düzenli dinlenme sağlıklı yaşlanmayı destekliyor.";
  if (state.player.age >= 55)
    return "Geç kariyerde yoğun haftaların toparlanması daha uzun sürüyor; iş yükü ve dinlenme dengesi önem kazandı.";
  if (state.player.age >= 45)
    return "Orta yaşamda toparlanma payı daralıyor; mevcut sağlık ve dinlenme seçimlerin belirleyici.";
  return "Enerji ve stres; haftalık kararlar, iş yükü ve ulaşım tarafından etkilenir.";
}

function renderWeekPlan(activeCases, projectedBalance) {
  const plan = weekPlan(state, {
    openCases: activeCases,
    caseLabel: openCaseLabel,
    projected: projectedBalance,
    effectLabel: (effect) => LIFE_DEPTH_EVENTS.find((e) => e.id === effect.eventId)?.title || "Geçmiş bir karar geri dönecek",
  });
  const week = state.time.absoluteWeek;
  const goal = plan.goal
    ? `<strong>${escapeText(hedefAdi(plan.goal.label))}</strong><small>İlerleme ${plan.goal.progress}% · ${plan.goal.wait ? `taahhüt karşılığı ${plan.goal.wait} hafta sonra` : `taahhüt ${plan.goal.streak}/${STREAK_PAYOFF} hafta`}</small>`
    : `<strong>Açık bir orta vadeli hedef yok</strong><small>Bir hedef açılınca seçimler ona bağlanır.</small>`;
  const pressure = plan.pressure
    ? `<strong>${escapeText(plan.pressure.text)}</strong>${plan.pressures.slice(1).map((p) => `<small>${escapeText(p.text)}</small>`).join("")}`
    : `<strong>Bu hafta acil bir baskı yok</strong><small>Planlama için iyi bir hafta.</small>`;
  const opportunity = plan.opportunity
    ? `<strong>${escapeText(plan.opportunity)}</strong>`
    : `<strong>Belirgin bir fırsat yok</strong><small>Hedefe ayrılan haftalar fırsat doğurur.</small>`;
  const chain = plan.chain.length
    ? `<ol class="network-chain">${plan.chain.map((x) => `<li class="${x.future ? "is-future" : "is-past"}"><span>${x.future ? `+${Math.max(0, x.week - week)} ${weekUnit()}` : "Önceki"}</span>${escapeText(x.text)}</li>`).join("")}</ol>`
    : `<strong>Zincirde bekleyen sonuç yok</strong><small>Sonraya taşan seçimler burada görünür.</small>`;
  // Two blocks: on phones the decisions sit between them, so the choice stays
  // one screen away; on wide screens both sit above the decisions for planning.
  return {
    top: `<section class="network-plan is-top" aria-label="Haftanın baskısı ve hedefi">
      <article class="network-cell is-pressure"><p class="panel-kicker">ACİL BASKI</p>${pressure}</article>
      <article class="network-cell is-goal"><p class="panel-kicker">HEDEF</p>${goal}</article>
    </section>`,
    more: `<section class="network-plan is-more" aria-label="Fırsat ve sonuç zinciri">
      <article class="network-cell is-opportunity"><p class="panel-kicker">FIRSAT</p>${opportunity}</article>
      <article class="network-cell is-chain"><p class="panel-kicker">SONUÇ ZİNCİRİ</p>${chain}</article>
    </section>`,
  };
}

function weekUnit() {
  const lang = window.tlabI18n?.getLang?.();
  return lang === "pl" ? "tyg." : lang === "en" ? "wk" : "hf";
}

function renderDecisionTags(decisionId) {
  // The labels beside it already say money, energy and people; this adds the long game.
  return `<span class="decision-tags">${decisionTags(state, decisionId)
    .filter((tag) => tag.carry || !["zaman", "para", "enerji", "iliski", "ilişki"].includes(tag.domain))
    .map((tag) => `<span class="decision-tag is-${tag.domain}${tag.sign > 0 ? " is-up" : " is-down"}"><span>${escapeText(DOMAIN_LABEL[tag.domain])}</span> ${tag.domain === "zaman" ? "1" : tag.sign > 0 ? "+" : "−"}${tag.carry ? ` · ${escapeText(tag.carry.replace(/ hf$/, ` ${weekUnit()}`))}` : ""}</span>`)
    .join("")}</span>`;
}

function renderEconomyContext() {
  const year = economyYear(state), observed = Math.min(2025, year), monthly = getMonthlySummary(state);
  return kat(soz(`${year} yılında para`, `Money in ${year}`, `Pieniądze w ${year} roku`), `<div class="period-economy" aria-label="Dönem ekonomisi"><p>${escapeText(periodContext(state).label)}</p>
    <dl><div><dt>İş geliri</dt><dd>${money(monthly.income)}</dd></div><div><dt>Konut gideri</dt><dd>${money(monthly.housing)}</dd></div><div><dt>${year >= 2008 ? "A101 poşeti" : "Bakkal poşeti"}</dt><dd>${money(MARKET.grocery.cost)}</dd></div></dl>
    <p class="context-note">${escapeText(periodEconomyNote(year))} Ayda dört karar haftası vardır; son hafta ayın kalan günlerini kapsar. Temel tüketim aylık bütçeye dahildir. Çarşı ek harcamadır. Doğum tarihin: ${escapeText(state.player.birthDate)}.</p><p class="economy-source">${observed} yıllık TÜFE · <a href="${ECONOMY_SOURCE.cpi}" target="_blank" rel="noopener noreferrer">endeks kaynağı</a> · <a href="${WAGE_HISTORY_SOURCE}" target="_blank" rel="noopener noreferrer">dönem ücret serisi</a> · <a href="${ECONOMY_SOURCE.redenomination}" target="_blank" rel="noopener noreferrer">TL/YTL değişimi</a></p></div>`, { simge: "ekmek" });
}

function riskFileLine() {
  const text = state.flags?.risk?.banner?.text;
  return text ? `<p class="context-note">${escapeText(text)}</p>` : "";
}

function askerFileLine() {
  const text = state.flags?.askerlik?.banner?.text;
  return text ? `<p class="context-note">${escapeText(text)}</p>` : "";
}

function icraFileLine() {
  const text = state.flags?.icra?.banner?.text;
  return text ? `<p class="context-note">${escapeText(text)}</p>` : "";
}

/** Goals with a sum in them are kept in the game's own unit; they are read in the money of the year. */
function hedefAdi(label) {
  const sum = /([\d.]+) TL/.exec(label)?.[1];
  if (!sum) return label;
  const para = money(Number(sum.replaceAll(".", "")));
  if (label.startsWith("Depozito için")) return soz(`Depozito için ${para} biriktir`, `Save ${para} for a deposit`, `Odłóż ${para} na kaucję`);
  if (label.startsWith("Borcu azalt")) return soz(`Borcu azalt ve kenarda ${para} tut`, `Reduce your debt and keep ${para} in hand`, `Zmniejsz dług i trzymaj ${para} pod ręką`);
  return label.replace(`${sum} TL`, para);
}
const yuzde = (value) => soz(`%${value}`, `${value}%`, `${value}%`);

/** Money a friend owes: once it is due the player can ask for it or let it go. */
function alacakSatiri({ person, debt }) {
  const left = debt.dueWeek - state.time.absoluteWeek;
  return `<div class="alacak"><span class="vesika">${portre(gorunumOf(state, person.id))}</span><p><b>${escapeText(person.name)}</b><small>${left > 0 ? soz(`${left} hafta sonra ödeyecek`, left === 1 ? "Will pay in 1 week" : `Will pay in ${left} weeks`, `Odda za ${left} tyg.`) : soz("Günü geldi, sormanı bekliyor", "It is due; somebody has to ask", "Termin minął; trzeba zapytać")}</small></p><strong>${money(debt.payload.amount)}</strong><div><button class="button" data-alacak="${escapeText(person.id)}" data-iste="1" ${left > 0 || state.events.active ? "disabled" : ""}>${soz("Parayı iste", "Ask for it", "Poproś o zwrot")}</button><button class="button button-quiet" data-alacak="${escapeText(person.id)}" ${state.events.active ? "disabled" : ""}>${soz("Boş ver, sil", "Let it go", "Daruj dług")}</button></div></div>`;
}

function renderDashboard(surface = "dashboard") {
  const depth = refreshLifeArcs(state);
  const causalEconomy = economyCausality(state);
  const remaining = Math.max(0, getWeeklyActivityLimit(state) - state.weekly.used);
  const activeCases = getPlayerVisibleOpenCases(state);
  const monthly = getMonthlySummary(state);
  const projectedBalance = state.finances.balance + monthly.income - monthly.expenses;
  const weekPlanHtml = renderWeekPlan(activeCases, projectedBalance);
  if (surface === "goals") return screenHead("goals") + `<section class="life-depth-panel">${kunye({ simge: "hedef", baslik: depth.phase === "opening" ? soz("Hayatını kuruyorsun", "Building your life", "Budujesz swoje życie") : depth.phase === "midgame" ? soz("Hayatın ortası", "The middle of your life", "Środek życia") : soz("Geriye ne kalacak?", "What will you leave behind?", "Co po tobie zostanie?"), alt: soz("Hayatının uzun vadeli gidişatı", "Where your life is heading", "Dokąd zmierza twoje życie"), ic: olcer(soz("Para rahatlığı", "How safe your money is", "Zapas pieniędzy"), Math.round(causalEconomy.safety), { kotu: causalEconomy.safety < 30 }) + olcer(soz("Zaman darlığı", "How short you are of time", "Brak czasu"), Math.round(causalEconomy.timePressure), { kotu: causalEconomy.timePressure > 65 }) })}
      <section class="panel"><div class="panel-head"><h2>Hedefler</h2><span>${depth.goals.length}</span></div>${depth.goals.map((goal) => olcer(`${goal.priority ? `${escapeText(PRIORITY_OPTIONS[goal.priority])}: ` : ""}${escapeText(hedefAdi(goal.label))}`, Math.round(goal.progress), { yazi: yuzde(Math.round(goal.progress)) }).replace("body-row", "body-row hedef-satiri")).join("") || `<p class="empty">Şu anda ayrı bir orta vadeli hedef yok.</p>`}</section>
      <section class="panel"><div class="panel-head"><h2>${soz("Hayatının kolları", "The strands of your life", "Wątki twojego życia")}</h2></div><div class="kollar">${Object.values(depth.arcs).filter((arc) => arc.stage !== "start" || arc.unresolvedIssue).slice(0, 8).map((arc) => `<article class="kol a-${arc.stage}">${ikon({ career: "is", education: "okul", relationship: "kalp", family: "aile", finance: "para", housing: "anahtar", social: "insanlar", status: "yildiz", health: "nabiz", crisis: "simsek" }[arc.id] || "hedef")}<div><h3>${escapeText(phraseText(LIFE_ARC_LABELS[arc.id][0]))}</h3><p>${escapeText(arc.unresolvedIssue || arc.opportunities[0] || "Süreç açık")}</p></div><b>${escapeText({ development: soz("ilerliyor", "moving on", "w toku"), tension: soz("gergin", "tense", "napięcie"), crisis: soz("zor günler", "hard days", "trudne dni"), turning: soz("dönüm noktası", "turning point", "punkt zwrotny"), outcome: soz("sonuçlandı", "settled", "zakończone"), start: soz("başlangıç", "beginning", "początek") }[arc.stage])}</b></article>`).join("") || `<p class="empty">${soz("Birkaç hafta yaşa, burası dolar.", "Live a few weeks and this fills up.", "Przeżyj kilka tygodni, a to się zapełni.")}</p>`}</div></section>
      ${depth.echoes.length ? `<p class="result">${soz("Peşini bırakmayan karar", "A decision that follows you", "Decyzja, która wraca")}: ${escapeText(yankiAdi(depth.echoes.at(-1)))}</p>` : ""}</section>`;
  if (surface === "decisions") return screenHead("decisions") + `<section class="panel week-panel"><div class="panel-head"><h2>Zamanını nasıl kullandın?</h2><span>${escapeText(bankText(window.tlabI18n?.getLang?.() || "tr", `${remaining} işe vaktin var`, `Time for ${remaining} more`, `Czas na ${remaining} więcej`))}</span></div>${partnerFileLine()}${workplaceFileNote()}${riskFileLine()}${askerFileLine()}${icraFileLine()}${weekPlanHtml.top}<div class="decisions">${kararlarHtml(getAvailableDecisions(state), { gorsel: (id, card) => kartGorseli(state, id, card),
        check: (decision) => canApplyDecision(state, decision.id), text: escapeText, money, tags: (decision) => renderDecisionTags(decision.id),
      })}</div>${weekPlanHtml.more}${renderResult("Bu haftanın kararlarını ver veya zamanı ilerlet.")} </section>`;
  return `<div class="workspace-head"><h1>Hayatın</h1>${renderWeekControl()}</div>
    ${evEkrani(state, { money, last: lastWeek, notes: telefonDurumu().notes, simge: telefonSimgesi(state), rutin: rutinKalan(state, rutinOku(getActiveSlot(localStorage))), ilk: state.time.absoluteWeek <= 2 && !state.memories.some((memory) => memory.week < state.time.absoluteWeek && memory.year < state.time.year), yil: renderScenarioPanel() })}`;
}

function renderWeekControl() {
  return yaprak(state);
}

function workplaceFileNote() {
  const book = state.flags?.workplace;
  if (!book) return "";
  const lines = [book.peerShifts, book.managerLog, book.notes]
    .flatMap((list) => (Array.isArray(list) ? list : []))
    .filter((row) => row?.text)
    .sort((a, b) => (b.week || 0) - (a.week || 0))
    .slice(0, 2);
  return lines.map((row) => `<p class="context-note">${escapeText(gameplayText(row.text))}</p>`).join("");
}

function partnerFileLine() {
  const pending = (state.openCases || []).some((item) => item.type === "partner-month" && item.status === "pending");
  const text = state.flags?.partnerMonth?.banner?.text;
  return pending && text ? `<p class="context-note">${escapeText(text)}</p>` : "";
}

function jobOffer(job, { retired, home, active }) {
  const commute = getCommuteExplanation(home.id, job.id), isCurrent = state.career.jobId === job.id, eligibility = isEligibleForJob(state, job);
  const pay = isCurrent ? getMonthlyEmploymentIncome(state) : job.salary, gain = pay - (active ? getMonthlyEmploymentIncome(state) : 0), spent = state.weekly.used >= getWeeklyActivityLimit(state);
  const blockReason = retired ? "Emeklilikten sonra normal iş teklifleri kapalı." : isCurrent ? "Zaten bu işte çalışıyorsun." : !eligibility.ok ? eligibility.reason : state.career.pendingJob ? "Önce bekleyen iş başlangıcı sonuçlanmalı." : spent ? "Bu haftanın aktivite hakkı bitti." : "";
  const venture = job.id === "shop_owner" || job.id === "startup" ? `<p class="context-note">Genç girişimci yolu: bu unvan mahallede ikinci ve üçüncü tezgâhın bekleme süresini kaldırır. En fazla üç tezgâh; her biri ayrı karar ister.</p>` : "";
  return `<li><details class="option-card ${isCurrent ? "is-current" : ""} ${eligibility.ok ? "" : "is-locked"}"><summary>${satir({ simge: eligibility.ok ? "" : "kilit", resim: isResmi(job.id), ad: escapeText(job.title), alt: eligibility.ok ? escapeText(JOB_FAMILY_LABELS[job.family] || job.family) : escapeText(eligibility.reason), son: money(pay), sonAlt: isCurrent ? soz("Şimdiki işin", "Your job", "Twoja praca") : gain ? `<span class="${gain > 0 ? "iyi" : "kotu"}">${gain > 0 ? "+" : "−"}${money(Math.abs(gain))}</span>` : "" })}</summary>
    <div><dl><div><dt>İş yükü</dt><dd>${lifeLabel(job.load)}</dd></div><div><dt>Haftalık etki</dt><dd>Enerji ${job.energy + commute.energy} · Stres +${job.stress + commute.stress}</dd></div><div><dt>Ulaşım</dt><dd>${escapeText(commute.label)}</dd></div><div><dt>Güvence</dt><dd>${job.security}</dd></div><div><dt>Deneme süresi</dt><dd>${job.terms?.probationWeeks || 0} hafta · ${escapeText(job.terms?.review || "")}</dd></div><div><dt>Gereksinim</dt><dd>${escapeText(describeJobRequirements(job))}</dd></div></dl>${venture}<button class="button ${eligibility.ok && !isCurrent ? "button-primary" : ""}" data-job-offer="${job.id}" ${blockReason ? "disabled" : ""} title="${escapeText(blockReason)}">Teklifi kabul et</button>${blockReason && !isCurrent ? `<p class="context-note">${escapeText(blockReason)}</p>` : ""}</div></details></li>`;
}

function renderCareer() {
  const active = getJobById(state.career.jobId), retired = state.career.retirement?.status === "retired", retirement = getRetirementEligibility(state), home = getHomeById(state.household.homeId), experience = experienceSummary();
  const offers = JOBS.filter((job) => (!job.since || state.time.year >= job.since) && job.id !== active?.id), byPay = (a, b) => b.salary - a.salary;
  const open = offers.filter((job) => isEligibleForJob(state, job).ok).sort(byPay), locked = offers.filter((job) => !isEligibleForJob(state, job).ok).sort((a, b) => a.salary - b.salary), row = (job) => jobOffer(job, { retired, home, active });
  const pay = retired ? state.career.retirement.monthlyIncome : active ? getMonthlyEmploymentIncome(state) : 0, commute = getCommuteExplanation(home.id, active?.id || null);
  return screenHead("career") + kunye({ simge: "is", resim: active && !retired ? isResmi(active.id) : "", baslik: retired ? "Emekli" : active ? escapeText(eventTitle(active)) : "İşsiz", alt: retired ? escapeText(getPlayerLifeStage(state).label) : active ? `${escapeText(experience.familyLabel)}, ${soz(`${state.career.weeksInRole} haftadır bu işte`, `${state.career.weeksInRole} weeks in this job`, `${state.career.weeksInRole} tyg. w tej pracy`)}` : soz("Aşağıdan bir iş seç.", "Pick a job below.", "Wybierz pracę poniżej."), tutar: money(pay), tutarAlt: soz("ayda", "a month", "miesięcznie"), ic: active && !retired ? olcer(soz("İşteki notun", "Your rating", "Twoja ocena"), state.career.performance, { kotu: state.career.performance < 40 }) : "" }) + `
    ${state.career.pendingJob ? `<p class="result">${escapeText(getJobById(state.career.pendingJob.jobId).title)} başlangıcı ${Math.max(0, state.career.pendingJob.startWeek - state.time.absoluteWeek)} hafta sonra.</p>` : ""}
    ${workplaceFileNote()}
    <section class="panel"><div class="panel-head"><h2>${soz("Sana uygun işler", "Jobs you can take", "Praca dla ciebie")}</h2><span>${open.length}</span></div>${open.length ? `<ul class="satirlar">${open.map(row).join("")}</ul>` : `<p class="empty">${soz("Şu an daha iyi bir teklif yok. Okul ve deneyim yeni kapılar açar.", "No offer right now. School and experience open new doors.", "Na razie brak ofert. Szkoła i doświadczenie otworzą nowe drzwi.")}</p>`}${renderResult("Teklif kabulü bir karar hakkı kullanır. İş başlangıcı yerel erişime göre 1–2 hafta sürer; kabulden sonra Takvim’de görünür.")}</section>
    ${kat(soz("Şartı henüz tutmayanlar", "Not yet within reach", "Jeszcze poza zasięgiem"), `<ul class="satirlar">${locked.map(row).join("")}</ul>`, { simge: "kilit", sayi: locked.length })}
    ${kat(soz("Deneyim, güvence ve emeklilik", "Experience, security and pension", "Doświadczenie, pewność i emerytura"), `<div class="detail-summary"><div><span>Kariyer bandı</span><strong>${escapeText(experience.band.label)}</strong></div><div><span>Alan deneyimi</span><strong>${experience.weeks} hafta</strong><small>${experience.months} ay</small></div><div><span>Güvence</span><strong>${active?.security || "—"}</strong></div><div><span>İş yükü</span><strong>${lifeLabel(active?.load || 0)}</strong></div><div><span>Eğitim seviyesi</span><strong>${escapeText(getEducationLevelLabel(state.education.level))}</strong><small>${state.education.fields.length ? escapeText(state.education.fields.map((field) => getFieldLabel(field)).join(" · ")) : "Alan yok"}</small></div><div><span>${escapeText(home.title)} ulaşımı</span><strong>${escapeText(commute.label)}</strong><small>${escapeText(commute.detail)}</small></div><div><span>Emeklilik</span><strong>${retired ? "Tamamlandı" : retirement.eligible ? "Karar verilebilir" : "Henüz uygun değil"}</strong><small>${retired ? `H${state.career.retirement.retiredWeek}` : retirement.eligible ? `Tahmini gelir ${money(getRetirementIncomePreview(state))}` : escapeText(retirement.reason)}</small></div></div>${renderFiscalSocialSummary(state, money, document.documentElement?.lang || "tr")}`, { simge: "dosya" })}
    ${kat(soz("Kariyer geçmişin", "Your career so far", "Twoja kariera"), `<div class="history">${state.career.history?.length ? state.career.history.slice(-12).reverse().map((entry) => `<div class="memory"><strong>${entry.year}</strong> · ${escapeText(entry.label)}</div>`).join("") : `<p class="empty">Henüz bir kariyer dönüm noktası yok.</p>`}</div>`, { simge: "gecmis" })}
    ${active ? `<button class="button button-danger action-footer" id="quit-job" ${state.career.pendingJob || state.weekly.used >= getWeeklyActivityLimit(state) ? "disabled" : ""}>İşi bırak</button>` : ""}`;
}

function experienceSummary() {
  const job = getJobById(state.career.jobId);
  const familyId = job?.family || null;
  const weeks = familyId ? getFamilyExperience(state, familyId) : 0;
  return {
    familyLabel: familyId ? JOB_FAMILY_LABELS[familyId] || familyId : "—",
    weeks,
    months: Math.floor(weeks / 4),
    band: getCareerBand(weeks),
  };
}

function renderEducation() {
  const education = state.education, progress = getEducationProgress(state), blocked = Boolean(education.active) || Boolean(state.events.active);
  const fields = education.fields.length ? education.fields.map((field) => escapeText(getFieldLabel(field))).join(", ") : "Henüz alan yok";
  const row = (path) => {
    const affordable = state.finances.balance >= path.enrollmentFee, full = path.load.full || { energy: 0, stress: 0 }, part = path.load.part || { energy: 0, stress: 0 };
    const reason = education.active ? "Zaten devam eden bir eğitimin var." : state.events.active ? "Önce açık olayı sonuçlandır." : !affordable ? `Kayıt için ${money(path.enrollmentFee)} gerekiyor.` : "";
    return `<li><details class="option-card"><summary>${satir({ resim: okulResmi(path.id), ad: escapeText(path.displayName), alt: `${path.grantsLevel ? `${escapeText(getEducationLevelLabel(path.grantsLevel))}, ` : ""}${escapeText(getFieldLabel(path.grantsField))}`, son: money(path.enrollmentFee), sonAlt: soz(`${getPathDurationWeeks(path, "full")} hafta`, `${getPathDurationWeeks(path, "full")} weeks`, `${getPathDurationWeeks(path, "full")} tyg.`) })}</summary>
      <div><p class="context-note">${escapeText(path.summary)}</p><dl><div><dt>Süre</dt><dd>Tam ${getPathDurationWeeks(path, "full")} hafta · Yarı ${getPathDurationWeeks(path, "part")} hafta</dd></div><div><dt>Kayıt ücreti</dt><dd>${money(path.enrollmentFee)}</dd></div><div><dt>Aylık ücret</dt><dd>${money(path.monthlyTuition)}</dd></div><div><dt>Haftalık yük</dt><dd>Tam: enerji ${full.energy} · stres +${full.stress}<br>Yarı: enerji ${part.energy} · stres +${part.stress}</dd></div></dl>
      <div class="edu-actions">${path.allowedIntensity.map((intensity) => `<button class="button" data-enroll="${path.id}" data-intensity="${intensity}" ${blocked || !affordable ? "disabled" : ""} title="${escapeText(reason)}">${escapeText(getIntensityLabel(intensity))} başla</button>`).join("")}</div>${reason ? `<p class="context-note">${escapeText(reason)}</p>` : ""}</div></details></li>`;
  };
  return screenHead("education") + kunye({ simge: "okul", resim: okulResmi(education.active?.pathId || "university"), baslik: progress ? escapeText(progress.path.displayName) : escapeText(getEducationLevelLabel(education.level)), alt: progress ? `${escapeText(getIntensityLabel(progress.intensity))}, ${soz(`${progress.remainingWeeks} hafta kaldı`, `${progress.remainingWeeks} weeks left`, `zostało ${progress.remainingWeeks} tyg.`)}` : fields, tutar: progress ? money(progress.path.monthlyTuition) : "", tutarAlt: soz("ayda", "a month", "miesięcznie"), ic: progress ? olcer("İlerleme", progress.percent, { yazi: `${progress.points}/${progress.targetPoints}` }) + `<p class="context-note">Haftalık yük: enerji ${progress.weeklyLoad.energy} · stres +${progress.weeklyLoad.stress}. ${soz("Bu ay eğitim gideri", "Tuition this month", "Czesne w tym miesiącu")}: ${money(education.tuitionOwedThisMonth)}</p>` : `<p class="context-note">Şu an bir programa kayıtlı değilsin.</p>` }) + `
    <section class="panel"><div class="panel-head"><h2>Eğitim yolları</h2><span>${EDUCATION_PATHS.length}</span></div><ul class="satirlar">${EDUCATION_PATHS.filter((path) => path.id !== education.active?.pathId).map(row).join("")}</ul>${renderResult("Eğitime kaydolmak haftalık karar hakkı kullanmaz; haftalık enerji ve stres yükü getirir.")}</section>
    ${progress ? `<button class="button button-danger action-footer" id="stop-education">Eğitimi bırak</button><p class="context-note">Bırakırsan biriken ilerleme silinir, ödenen ücret iade edilmez ve bu ayın eğitim gideri yine tahsil edilir.</p>` : ""}`;
}

function renderLocationPanel(housing = false){
 const current=currentDistrict(state),selected=getDistrict(selectedDistrictId)||current||getDistrict('uskudar');
 const p=districtProfile(state,selected.id),preview={...state,household:{...state.household,location:{districtId:selected.id},semt:{...state.household.semt,live:null}}};
 const familyTravel=socialTravel(preview,'anne');
 const job=getJobById(state.career.jobId),commute=getCommuteExplanation(state.household.homeId,state.career.jobId,preview);
 const back=locationMoveQuote(state,'uskudar','family');
 const cityButtons=Object.entries(CITIES).map(([id,name])=>`<button class="button button-quiet" data-location-city="${id}" aria-pressed="${selected.city===id}">${name}</button>`).join('');
 const homes=!housing?"":HOMES.filter(h=>h.id!=='family').map(h=>{const q=locationMoveQuote(state,selected.id,h.id),check=locationMoveAvailability(state,selected.id,h.id);return `<article class="option-card"><h3>${escapeText(h.title)}</h3><dl><div><dt>Aylık konut tabanı</dt><dd>${money(Math.round(h.monthlyCost*p.rent))}</dd></div><div><dt>Tek seferlik taşınma</dt><dd>${money(q.cost)}</dd></div><div><dt>Zaman</dt><dd>${q.slots} karar</dd></div></dl><button class="button" data-location-move="${selected.id}" data-location-home="${h.id}" ${check.ok?'':'disabled'}>Bu bölgeye taşın</button>${!check.ok?`<p class="context-note">${escapeText(check.reason)}</p>`:''}</article>`;}).join('');
 return `<section class="panel location-panel"><div class="panel-head"><div><p class="eyebrow">${escapeText(bankText(document.documentElement?.lang || "tr", "Seçili bölge", "Selected district", "Wybrana dzielnica"))}</p><h2>${escapeText(CITIES[selected.city]+" · "+selected.name)}</h2></div></div><p class="context-note">${current?'Konumun kira, yol ve günlük bütçene yansıyor.':'Semtini seçene kadar mevcut kira ve ulaşım düzenin korunur.'} Aile ve eski arkadaş çevren İstanbul’da kalır; birlikte yaşadığın partnerin seninle taşınır.</p>${housing ? `<button class="button button-quiet" data-view="city">${escapeText(screenTitle("city", window.tlabI18n?.getLang?.()))} · ${escapeText(selected.name)}</button>` : `<div class="location-cities" role="group" aria-label="Şehir seçimi">${cityButtons}</div>${renderRegionMap(state,selected,{escapeText})}`}<div class="panel-head" id="region-selection-info"><div><p class="eyebrow">${escapeText(p.kind)}</p><h3>${escapeText(selected.name)}</h3></div></div><div class="detail-summary"><div><span>İşe yol yükü</span><strong>${escapeText(commute.label)}</strong><small>${escapeText(commute.detail)}</small></div><div><span>Aylık işe ulaşım</span><strong>${money(locationCosts(preview).transport)}</strong></div><div><span>Günlük yaşam bütçesi</span><strong>${Math.round(p.living*100)} / 100</strong><small>Mevcut diğer giderlere uygulanır</small></div><div><span>Eğitim erişimi</span><strong>${p.education?'Ek yol planlaması':'Daha yakın seçenekler'}</strong><small>${p.education?'Aktif eğitim: haftada +1 yük, −2 enerji':'Ek eğitim ulaşım yükü yok'}</small></div></div>${kat(soz("Bu semtte yaşamak ne değiştirir?", "What changes if you live here?", "Co zmienia życie tutaj?"), `<p class="context-note">${p.rail?escapeText(p.railName)+' bu tarihte açık; ulaşım yükü hesabına dahil.':'Bu tarihte bu bölge için metro indirimi yok; otobüs, yol ve varsa deniz ulaşımı esas alınıyor.'} ${job?`Mevcut mesleğinle yeni işe geçiş: ${1+locationJobDelay(preview,job)} hafta; açık iş garantisi değildir.`:'İşsizken maaş ve işe ulaşım gideri yok; İş ekranından yeni iş seçebilirsin.'} Sosyal buluşma yakınlık etkisi: ${Math.round(6*p.social)}; eski çevreyle buluşma ${1+familyTravel.slots} karar ve ${money(familyTravel.cost)} yol bedeli kullanır (buluşmanın kendi harcaması ayrıca).</p><p class="context-note">Yerel işletme kira katsayısı ${p.rent.toFixed(2)}. Tamir/üretim, öğrenci çevresinde internet kafe veya hizmet/ticaret uyumu ciroyu etkiler; kazanç garanti değil. Mevcut işletme evle birlikte taşınmaz.</p><p class="context-note" data-location-risk>${escapeText(locationRiskCopy(preview,window.tlabI18n?.getLang?.() || "tr",selected.id))}</p>`)}${housing ? `<div class="option-grid">${homes}</div>` : `<button class="button" data-view="home">${escapeText(screenTitle("home", window.tlabI18n?.getLang?.()))} · ${escapeText(selected.name)}</button>`}${housing && current?`<p class="context-note">Aile evine dönüş: ${money(back.cost)} · ${back.slots} zaman. İş, eğitim ve ortak ev koşulları geçerlidir.</p><button class="button button-quiet" id="return-family-area">İstanbul’daki aile evine dön</button>`:''}<details><summary>Konum hesabı hakkında</summary><p class="context-note">Kira, süre ve fırsat farkları dönem ekonomisine bağlı oyun varsayımlarıdır; ilan fiyatı veya gerçek yol tarifi değildir. Raylı ulaşım tarihleri kaynaklıdır. Şehir değiştirirken mevcut iş, okul ve işletme otomatik taşınmaz.</p></details>${renderResult()}</section>`;
}

function renderHomes() {
  const mortgageQuote = price => {
    const lang = document.documentElement?.lang || "tr";
    const down = Math.ceil(price * MORTGAGE_TERMS.downPercent / 100);
    const payment = amortizedPayment(price - down, MORTGAGE_TERMS.rateBps, MORTGAGE_TERMS.months);
    return `${money(down)} · ${MORTGAGE_TERMS.months} × ${money(payment)} · ${mortgageText("note", lang)}`;
  };
  const offer = (kind) => binaAdi(ilanBinasi(state.time.absoluteWeek, kind));
  const properties = [...state.wealth.properties.flatMap((p) => [wealthButton("property-sell", p.id, p.occupancy === "owner" ? "Evini sat" : "Aldığın evi sat", `${binaAdi(mulkBinasi(p))} · Değer ${money(p.currentValue)}`), ...(p.occupancy === "owner" ? [] : [wealthButton(p.occupancy === "rental" ? "property-vacant" : "property-rent", p.id, p.occupancy === "rental" ? "Boş bırak" : "Kiraya ver", p.occupancy === "rental" ? "Kira kesilir" : "Aylık kira başlar")])]), wealthButton("property-owner", "cash", "Ev al", `${money(480000)} · ${offer("owner")}`, state.finances.balance < 480000 || state.wealth.properties.some((p) => p.occupancy === "owner")), wealthButton("property-owner", "mortgage", "Ev al, borçla", `${offer("owner")} · ${mortgageQuote(480000)}`, state.finances.balance < 144000 || state.wealth.properties.some((p) => p.occupancy === "owner")), wealthButton("property-rental", "cash", "Kiraya vereceğin evi al", `${money(420000)} · ${offer("rental")}`, state.finances.balance < 420000 || state.wealth.properties.some((p) => p.occupancy === "rental")), wealthButton("property-rental", "mortgage", "Kiraya vereceğin evi borçla al", `${offer("rental")} · ${mortgageQuote(420000)}`, state.finances.balance < 126000 || state.wealth.properties.some((p) => p.occupancy === "rental"))].join("");

  const activeCommute = currentCommuteExplanation();
  const housing = getMonthlySummary(state).housingBreakdown;
  const owned = state.wealth.properties.filter((property) => property.occupancy === "owner");
  const rentals = state.wealth.properties.filter((property) => property.occupancy !== "owner");

  const here = getHomeById(state.household.homeId);
  const homeRow = (home) => {
    const cost = Math.round(getMoveCost(home.id) * locationCosts(state).rent), current = state.household.homeId === home.id, affordable = state.finances.balance >= cost;
    const disabled = current || !affordable || (home.id === "family" && currentDistrict(state)) || state.weekly.used + 2 > getWeeklyActivityLimit(state) || state.weekly.selectedIds.some((id) => id.startsWith("move-home:") || id === "move-location") || state.events.active;
    const commute = getCommuteExplanation(home.id, state.career.jobId, state);
    return `<li><details class="option-card ${current ? "is-current" : ""}"><summary>${satir({ resim: evResmi(state, home.id), ad: escapeText(home.title), alt: escapeText(home.district), son: money(Math.round(home.monthlyCost * locationCosts(state).rent)), sonAlt: current ? "Burada yaşıyorsun" : soz("ayda", "a month", "miesięcznie") })}</summary><div><dl><div><dt>Mahremiyet</dt><dd>${lifeLabel(home.privacy)}</dd></div><div><dt>İşe ulaşım</dt><dd>${escapeText(commute.label)}</dd></div><div><dt>Haftalık ulaşım</dt><dd>${escapeText(commute.detail)}</dd></div><div><dt>Taşınma</dt><dd>${money(cost)}</dd></div></dl><button class="button" data-move-home="${home.id}" ${disabled ? "disabled" : ""}>${current ? "Burada yaşıyorsun" : affordable ? "Taşın" : "Para yetersiz"}</button></div></details></li>`;
  };
  const flat = state.household?.semt?.holdings?.find((h) => h.occupancy === "live"); // a flat in one of the named buildings
  return screenHead("home") + kunye({ simge: owned.length ? "anahtar" : "kira", resim: evResmi(state, evTuru(state) === "own" || flat ? "" : state.household.homeId), baslik: owned.length || flat?.mode === "owned" ? soz("Kendi evin", "Your own home", "Twój własny dom") : flat ? soz("Kiralık evin", "Your rented flat", "Twoje wynajęte mieszkanie") : escapeText(here.title), alt: `${oturulanBina(state) < 0 ? "" : `<b>${escapeText(binaAdi(oturulanBina(state)))}</b><br>`}${escapeText(activeCommute.label)}: ${escapeText(activeCommute.detail)}`, tutar: money(housing.total), tutarAlt: soz("ayda", "a month", "miesięcznie") }) + `
    ${housing.partnerContribution || housing.familyContribution ? `<p class="context-note">${housing.partnerContribution ? `Ortak gider +${money(housing.householdExtra)} · Partner payı −${money(housing.partnerContribution)}` : ""}${housing.familyContribution ? ` Konut ${money(housing.base)} · Aile katkısı ${money(housing.familyContribution)}` : ""}</p>` : ""}
    ${renderHouseholdContext()}
    <p class="context-note">${escapeText(PRIVACY_CONTEXT)}</p>
    <section class="panel"><div class="panel-head"><h2>${soz("Nerede yaşayacaksın?", "Where will you live?", "Gdzie zamieszkasz?")}</h2></div><ul class="satirlar">${HOMES.map(homeRow).join("")}</ul>${renderResult("Konut değiştirmek 2 zaman ve tek seferlik taşınma maliyeti kullanır.")}</section>
    <section class="panel"><div class="panel-head"><h2>${soz("Ev al, sat, kirala", "Buy, sell, let", "Kup, sprzedaj, wynajmij")}</h2><span>${state.wealth.properties.length}/3</span></div><p class="context-note">Kendi evinde kira yok. Bakım ve varsa ev borcu sürer. Kiradaki ev gelir de gider de yazar. Borç dökümü Para'da.${rentals.length ? ` ${rentals.length} kiralık ev: ${rentals.filter((property) => property.occupancy === "rental").length} dolu.` : ""}</p><div class="wealth-grid">${properties}</div></section>
    ${renderMortgages()}
    ${renderLocationPanel(true)}
    ${renderSemtEmlak(state, { money, escapeText, regionId:(getDistrict(selectedDistrictId)||currentDistrict(state)||getDistrict("uskudar")).id, surface:"housing" })}`;
}

function getFriendLoanAmount() {
  const definition = getEventDefinition("loan_repayment");
  const collect = definition?.choices.find((choice) => choice.id === "collect");
  return Number.isFinite(collect?.effects?.money) ? collect.effects.money : null;
}

function wealthButton(action, value, label, detail, disabled = false) {
  const availability = getWealthActionAvailability(state, action, value);
  const reason = disabled && availability.ok ? "Bu seçenek mevcut durumda kullanılamıyor." : availability.reason || "";
  // A price leads its row: it stands at the end of the line, the rest explains it.
  const [first, ...rest] = String(detail).split(" · "), priced = rest.length > 0 && /^[−-]?(₺\s?)?[\d.,]+\s?(TL|YTL|₺|zł)?( \((?:eski|old|stare)\))?( peşin)?$/.test(first);
  const shortOfCash = /gerekiyor|Yeterli para/.test(reason);
  // What it does to the body and how long it takes are labels, the same ones as on a decision.
  const olculu = (part) => part.trim().replace(/^Decisions? (?=\d)/, "Karar ").replace(/^Energy (?=[+−-])/, "Enerji ").replace(/^Stress (?=[+−-])/, "Stres ").replace(/^Health (?=[+−-])/, "Sağlık ");
  const parts = (priced ? rest : String(detail).split(" · ")).map(olculu), time = parts.map((part) => /^Karar (\d+)$/.exec(part.trim())?.[1]).find(Boolean), effects = etkiler(parts.filter((part) => /^(?:enerji|stres|sağlık) [+−-]\d/i.test(part.trim())).join(" · "));
  const chips = etkiHtml(effects, money, 4) + (time && effects.length ? `<span class="etki">${soz(`${time} işlik vakit`, `${time} ${time === "1" ? "slot" : "slots"} of your week`, `${time} ${time === "1" ? "miejsce" : "miejsca"} w tygodniu`)}</span>` : "");
  const plain = chips ? parts.filter((part) => !/^Karar \d+$/.test(part.trim()) && !/^(?:enerji|stres|sağlık) [+−-]\d/i.test(part.trim())).join(" · ") : parts.join(" · ");
  const lines = [plain, disabled || !availability.ok ? (shortOfCash && priced ? soz("Paran yetmiyor", "Not enough money", "Za mało pieniędzy") : reason) : ""].filter(Boolean);
  const resim = action.startsWith("property") ? sokakResmi() : ["spend", "durable", "sell-durable", "subscription"].includes(action) ? urunResmi(value, economyYear(state)) : "";
  return `<button class="button wealth-action${priced ? " fiyatli" : ""}${resim ? " resimli" : ""}" data-wealth-action="${action}" data-wealth-value="${escapeText(value)}" ${disabled || !availability.ok ? "disabled" : ""} title="${escapeText(reason)}">${resim ? `<span class="urun"><img src="${resim}" alt="" loading="lazy" decoding="async" draggable="false"></span>` : ""}<strong>${escapeText(label)}</strong>${priced ? `<b class="fiyat">${escapeText(first)}</b>` : ""}${lines.length ? `<small>${lines.map(escapeText).join(" · ")}</small>` : ""}${chips ? `<span class="etkiler">${chips}</span>` : ""}</button>`;
}

/** What comes in and what goes out in a month, as two bars on one scale. */
function gelirGider(monthly) {
  const peak = Math.max(1, monthly.income, monthly.expenses);
  return `<div class="gelir-gider">${olcer(soz("Gelir", "Income", "Dochód"), monthly.income, { max: peak, yazi: money(monthly.income) })}${olcer(soz("Gider", "Spending", "Wydatki"), monthly.expenses, { max: peak, yazi: money(monthly.expenses) }).replace("body-row", "body-row gider")}</div>`;
}

/** What you own, part by part, on one line; what you owe stands below it. */
function varlikPaneli(worth, lang) {
  const parts = [["nakit", "Nakit", worth.cash], ["banka", bankText(lang, "Banka", "Bank", "Bank"), worth.bank || 0], ["yatirim", "Yatırım", worth.investments], ["ev", "Gayrimenkul", worth.property], ["esya", "Araç/eşya", worth.vehicle + worth.durables], ["is", "İşletme (tasfiye)", worth.business]];
  const all = parts.reduce((sum, [, , value]) => sum + Math.max(0, value), 0) || 1;
  return `<section class="panel varlik"><div class="panel-head"><h2>Net servet</h2><strong>${money(worth.total)}</strong></div><div class="varlik-serit" aria-hidden="true">${parts.filter(([, , value]) => value > 0).map(([id, , value]) => `<i class="v-${id}" style="flex-grow:${(value / all).toFixed(4)}"></i>`).join("")}</div>
    <div class="detail-summary wealth-summary">${parts.filter(([id, , value]) => value || id === "nakit" || id === "banka").map(([id, label, value]) => `<div class="v-${id}"><span>${label}</span><strong>${money(value)}</strong></div>`).join("")}<div class="v-borc"><span>Borç</span><strong>${worth.debt ? "−" : ""}${money(worth.debt)}</strong></div></div></section>`;
}

/** What shopping did, in one breath: the thing, how you feel after it, what it keeps doing. */
function alisverisSozu(done, action, id) {
  const label = phraseText((action === "durable" ? DURABLES[id] : MARKET[id])?.label || ""), signed = (value) => `${value > 0 ? "+" : "−"}${Math.abs(value)}`, e = done.effects || {}, lines = [`${label}.`];
  if (Number.isFinite(done.payout)) lines.push(done.payout > 0 ? soz(`Geriye ${money(done.payout)} döndü.`, `You got ${money(done.payout)} back.`, `Wróciło ${money(done.payout)}.`) : soz("Hepsi gitti.", "All of it is gone.", "Wszystko przepadło."));
  const felt = [[e.energy, "enerji", "energy", "energia"], [e.stress, "stres", "stress", "stres"], [e.health, "sağlık", "health", "zdrowie"]].filter(([value]) => value).map(([value, tr, en, pl]) => `${soz(tr, en, pl)} ${signed(value)}`).join(", ");
  if (felt) lines.push(`${felt[0].toLocaleUpperCase(soz("tr", "en", "pl"))}${felt.slice(1)}.`);
  const owned = action === "durable" ? id : MARKET_OWNERSHIP[id] || "", benefit = owned && durableBenefit(owned);
  if (benefit) lines.push(`${soz("Bundan sonra", "From now on", "Od teraz")}: ${phraseText(benefit)}.`);
  return lines.join(" ");
}

function renderFinance() {
  normalizeBusiness(state);
  const monthly = getMonthlySummary(state);
  const worth = netWorth(state);
  const projectedBalance = state.finances.balance + monthly.income - monthly.expenses;
  const personalDebts = getAllPersonalDebts();
  const friendLoan = state.openCases.find(
    (item) => item.type === "friend-loan" && item.status !== "resolved",
  );
  const friendLoanAmount = getFriendLoanAmount();
  const owedToPlayer = [
    ...(friendLoan && friendLoanAmount ? [{ name: "Mehmet", amount: friendLoanAmount }] : []),
  ];
  const ledger = [...state.finances.ledger].reverse().slice(0, 40), lang = document.documentElement?.lang || "tr";
  const shop = state.flags.business, valuations = state.finances.ledger.filter((row) => row.category === "valuation").slice(-11);
  return screenHead("finance") + kunye({ simge: "para", baslik: soz("Kasanda", "In your pocket", "W portfelu"), alt: `${soz("Ay sonu tahmini", "Expected at month end", "Prognoza na koniec miesiąca")}: <b>${money(projectedBalance)}</b>`, tutar: money(state.finances.balance), ic: gelirGider(monthly) }) + `<div class="para-iki"><div>
    ${varlikPaneli(worth, lang)}
    <div class="screen-links"><button class="button button-quiet" data-view="banks">${ikon("banka")}${soz("Bankanı ara", "Call your bank", "Zadzwoń do banku")}</button></div>
    <section class="panel"><div class="panel-head"><h2>Borçların</h2><span>${money(worth.debt)}</span></div>${state.wealth.debts.length ? state.wealth.debts.map((d) => `<p class="open-case"><b>${d.type === "mortgage" ? "Ev borcu" : d.type === "vehicle" ? "Araç borcu" : "Kişisel borç"}</b><span>${money(debtBalance(d))} · aylık ${money(mortgageDue(d))}</span></p>`).join("") : `<p class="empty">Açık varlık borcun yok.</p>`}${owedToPlayer.length || personalDebts.length ? `<h3 class="ara-baslik">Sana borçlu olanlar</h3>${personalDebts.map(alacakSatiri).join("")}${owedToPlayer.map((item) => `<p class="open-case"><b>${escapeText(item.name)}</b><span>${money(item.amount)}</span></p>`).join("")}` : ""}</section>
    ${kat(soz("Aylık gelir ve giderin", "Your month in detail", "Twój miesiąc dokładnie"), `<p class="open-case"><b>Maaş</b><span>${money(monthly.salary)}</span></p>${monthly.retirementIncome ? `<p class="open-case"><b>Emeklilik</b><span>${money(monthly.retirementIncome)}</span></p>` : ""}${monthly.wealth.income ? `<p class="open-case"><b>Kira</b><span>${money(monthly.wealth.income)}</span></p>` : ""}<p class="open-case"><b>Konut</b><span>−${money(monthly.housing)}</span></p><p class="open-case"><b>Yaşam/varlık</b><span>−${money(monthly.wealth.expenses)}</span></p><p class="open-case"><b>Ulaşım</b><span>−${money(monthly.transport)}</span></p><p class="open-case"><b>Diğer</b><span>−${money(monthly.otherExpenses)}</span></p>${monthly.parenting ? `<p class="open-case"><b>Çocuk</b><span>−${money(monthly.parenting)}</span></p>` : ""}${monthly.tuition ? `<p class="open-case"><b>Eğitim</b><span>−${money(monthly.tuition)}</span></p>` : ""}`, { simge: "hesap", sayi: `${monthly.income >= monthly.expenses ? "+" : "−"}${money(Math.abs(monthly.income - monthly.expenses))}` })}
    ${kat(soz("Son kapanan ay", "The last closed month", "Ostatni zamknięty miesiąc"), renderMonthlyCashCard(state.finances.lastMonthClose, (value, receipt) => paraDili(formatPeriodMoney(value, receipt.year, `${receipt.year}-${String(receipt.month).padStart(2, "0")}-01`)), Math.max(0, getWeeklyActivityLimit(state) - state.weekly.used), lang), { simge: "takvim" })}
    ${kat("Gündelik düzen", `<p class="context-note">Daha yüksek standart yalnız daha fazla seçenek ve düzenli gider sağlar; mutluluk satın alınmaz.</p><div class="wealth-grid">${Object.entries(LIFESTYLE_TIERS).map(([id, tier]) => wealthButton("lifestyle", id, tier.label, `Aylık ${money(tier.monthly)}`, state.wealth.lifestyle === id)).join("")}</div>`, { simge: "cay", sayi: escapeText(LIFESTYLE_TIERS[state.wealth.lifestyle].label) })}
    ${kat("Düzenli hizmetler", `<div class="wealth-grid">${Object.entries(SUBSCRIPTIONS).filter(([id, item]) => marketAvailableInYear(state, item) || state.wealth.subscriptions.some((x) => x.id === id)).map(([id, item]) => wealthButton("subscription", id, item.label, state.wealth.subscriptions.some((x) => x.id === id) ? `Aktif · aylık ${money(item.monthly)} · kapat` : `Aylık ${money(item.monthly)} · başlat`)).join("")}</div>`, { simge: "tekrar", sayi: state.wealth.subscriptions.length })}
    ${shop ? `<section class="panel business-panel"><div class="panel-head"><h2>${escapeText(BUSINESS_TYPES[shop.id]?.label || "İşletme")}</h2></div><p class="open-case"><b>${escapeText(BUSINESS_TYPES[shop.id]?.label || "İşletme")}</b><span>${shop.months} ay açık · Ölçek ${shop.level}/10 · ${shop.employees} çalışan · Borç ${money(shop.debt)}</span></p>${renderBusinessManagement()}<button class="button button-quiet" data-close-business="1">İşletmeyi sat / kapat (ekipman %25, borç düşülür)</button></section>` : kat("Küçük işletme kur", `<div class="business-panel"><p class="context-note">Sektör döneme göre açılır. Geçmişteki bir sektörün popüler olması garanti kazanç değildir; aylık ciro, gider, yorgunluk ve zarar ihtimali birlikte işler.</p><div class="wealth-grid">${Object.entries(BUSINESS_TYPES).filter(([, type]) => economyYear(state) >= type.since).map(([id, type]) => { const check = businessAvailability(state, id); return `<button class="button wealth-action resimli" data-business="${id}" ${check.ok ? "" : "disabled"} title="${escapeText(check.reason || "")}"><span class="urun"><img src="${dukkanResmi(id)}" alt="" loading="lazy" decoding="async" draggable="false"></span><strong>${escapeText(type.label)}</strong><small>kuruluş ${money(type.startup)} · 2 zaman · aylık sonuç değişken${check.reason ? ` · ${escapeText(check.reason)}` : ""}</small></button>`; }).join("")}</div></div>`, { simge: "dukkan" })}
    ${renderSemtEmlak(state, {money, escapeText, regionId:(getDistrict(selectedDistrictId)||currentDistrict(state)||getDistrict("uskudar")).id, surface:"business"})}
    ${kat(economyText("Yatırım raporu", "Investment report"), valuations.map((row) => `<p>${economyText("Hafta", "Week")} ${row.week}: ${escapeText(row.reason)}</p>`).join("") || `<p class="empty">${economyText("İlk ay kapanışında gerçekleşmemiş değer değişimleri görünür.", "Unrealized value changes appear at the first month close.")}</p>`, { simge: "artis" })}
    ${renderEconomyContext()}
    </div><div>
    <section class="panel" data-finance-ledger><div class="panel-head"><h2>Son işlemler</h2><span>${state.finances.ledger.length}</span></div><div class="history">${ledger.length ? ledger.map((entry) => `<div class="memory hareket${entry.amount >= 0 ? " arti" : ""}"><span>${escapeText(kalemAdi(entry.reason))}</span><strong>${entry.amount >= 0 ? "+" : ""}${money(entry.amount)}</strong><small>${escapeText(weeksAgoLabel(entry.week))}</small></div>`).join("") : `<p class="empty">Henüz bir işlem kaydı yok.</p>`}</div></section>
    </div></div>
    ${renderResult("Varlıklar piyasa değeriyle, borçlar kalan anaparayla gösterilir.")}`;
}

function renderMortgages() {
  const language = document.documentElement?.lang || "tr";
  const text = key => escapeText(mortgageText(key, language));
  const loans = state.wealth.debts.filter(isAmortizingMortgage);
  return `<section class="panel" data-mortgage-panel><div class="panel-head"><h2>${text("heading")}</h2></div><p class="context-note">${text("note")}</p><p class="context-note">${text("enforcement")}</p><div class="wealth-grid">${loans.map(debt => `<article class="wealth-card" data-mortgage-id="${escapeText(debt.id)}"><strong>${text(mortgageStatus(debt))}</strong><p>${text("collateral")}: ${escapeText(state.wealth.properties.find(p => p.id === debt.linkedAssetId)?.occupancy === "owner" ? bankText(language, "Kendi konutun", "Your home", "Twój dom") : bankText(language, "Yatırım konutu", "Investment property", "Nieruchomość inwestycyjna"))}</p><p>${text("principal")}: ${money(debt.principal)} · ${text("interest")}: ${money(debt.mortgage.interestDue)}</p><p>${text("due")}: ${money(mortgageDue(debt))} · ${text("months")}: ${debt.mortgage.monthsLeft}</p><p>${text("principalPayment")}: ${money(debt.mortgage.principalPaid)} · ${text("interestPayment")}: ${money(debt.mortgage.interestPaid)}</p><div class="wealth-actions">${wealthButton("mortgage-extra", debt.id, text("extra"), money(Math.min(5000, debtBalance(debt))))}${wealthButton("mortgage-close", debt.id, text("close"), money(debtBalance(debt)))}${wealthButton("mortgage-restructure", debt.id, text("restructure"), text("restructureDetail"))}</div></article>`).join("")}</div></section>`;
}

function renderBanks() {
  const worth = netWorth(state);
  const lang = document.documentElement?.lang || "tr";
  const text = (tr, en, pl) => escapeText(bankText(lang, tr, en, pl));
  const loan = state.wealth.debts.some((debt) => debt.type === "personal");
  return screenHead("banks") + `<div data-bank-account>${kunye({ simge: "banka", sol: !(state.finances.banking?.accounts || []).some((account) => !account.closed) ? "" : `<span class="banka-karti" aria-hidden="true"><i></i><b>${escapeText(state.player.name)}</b><small>•••• ${String(1000 + (state.world?.seed || state.meta?.seed || 7) % 9000).slice(-4)}</small></span>`, baslik: soz("Bankadaki paran", "Your money in the bank", "Twoje pieniądze w banku"), alt: `${text("İşlem bakiyesi", "Available transaction balance", "Dostępne środki na transakcje")}: <b>${money(state.finances.balance)}</b>`, tutar: money(worth.bank || 0) })}</div>
    ${renderResult()}
    ${renderBankAccounts(state, money, lang)}
    ${kat("Kredi ve geri ödeme", `<p class="context-note" data-bank-record>${escapeText(bankRecordText(state, document.documentElement?.lang || "tr"))}</p><div class="wealth-grid">${Object.keys(CREDIT_OFFERS).map((id) => { const offer = creditOffer(state, id); const check = creditAvailability(state, id); return `<button class="button decision" data-credit="${id}" ${check.ok ? "" : "disabled"} title="${escapeText(check.reason || "")}"><strong>${escapeText(offer.label)}: ${money(offer.cash)}</strong><small>${offer.months} ay × ${money(Math.ceil(offer.total / offer.months))} · toplam ${money(offer.total)}${check.reason ? ` · ${escapeText(check.reason)}` : ""}</small></button>`; }).join("")}</div>${loan ? `<button class="button button-quiet" data-repay-credit="1">İhtiyaç kredisini erken kapat</button>` : ""}<p class="context-note">Kredi gelir değildir: bugün nakit verir, gelecek aylara zorunlu ödeme yazar. Tutar ve toplam geri ödeme oyun içi varsayımdır; tarihsel banka teklifi değildir.</p>`, { simge: "kira", cls: "bank-panel" })}
    ${renderExchange()}
    ${kat("Yatırımlar", `<p class="context-note">Değerler ay sonunda deterministik değişir. Her işlemde %1 alış/satış farkı vardır; getiri garanti değildir.</p><div class="wealth-grid">${Object.entries(
      INVESTMENTS,
    )
      .map(([id, item]) => {
        const p = state.wealth.investments.find((x) => x.id === id);
        const pl = investmentPL(p), risk = Math.max(...item.monthlyRates.map(Math.abs)) >= .04 ? economyText("Yüksek", "High") : item.monthlyRates.some(r=>r<0) ? economyText("Orta", "Moderate") : economyText("Düşük", "Low");
        return `<article class="wealth-card"><strong>${escapeText(item.label)}</strong><small>Değer ${money(p?.value || 0)} · Maliyet ${money(p?.basis || 0)}</small><p class="investment-pl"><span>${economyText("Gerçekleşmemiş kâr/zarar", "Unrealized P/L")}</span>: ${money(pl.amount)} (${pl.percent.toFixed(1)}%)</p><small>${economyText("Risk", "Risk")}: ${risk} · ${economyText("Satışta %1 işlem farkı daha düşülür.", "Selling deducts a further 1% fee.")}</small><div class="wealth-actions">${wealthButton("invest-buy", id, "₺5.000 al", "İşlem farkı dahil", state.finances.balance < 5050)}${wealthButton("invest-sell", id, "₺5.000 sat", "Nakit yarat", (p?.value || 0) < 5000)}${wealthButton("invest-sell-all", id, economyText("Tümünü sat", "Sell all"), economyText("Net tutardan %1 düşülür", "A 1% fee is deducted"), !(p?.value > 0))}</div></article>`;
      })
      .join("")}</div>`, { simge: "artis", cls: "bank-panel", sayi: money(worth.investments) })}
    ${kat(text("Bankaların geçmişi ve resmî kaynaklar", "Bank history and official sources", "Historia banków i oficjalne źródła"), renderBankHistory(state.time.date || `${economyYear(state)}-01-01`, lang), { cls: "bank-directory" })}`;
}

/** Wheels and their upkeep stand with the cars, bets with the bets; the rest stays in the shops. */
const ROAD = ["bike", "scooter"], ROAD_CARE = ["car_service"], BET_COUNTERS = ["kumar", "ganyan"];
const sellButton = (d) => wealthButton("sell-durable", d.id, DURABLES[d.id].label, `${durableBenefit(d.id)} · ${economyText("İkinci el sat", "Sell used")}: ${money(Math.round(d.price * DURABLES[d.id].resale))}`);
const buyButtons = (wanted) => Object.entries(MARKET)
  .filter(([id, item]) => wanted(id) && marketAvailableInYear(state, item))
  .map(([id, item]) => wealthButton("spend", id, item.label, `${money(item.cost)} · ${marketEffectText(state, id)}`))
  .join("");

/** What stands in your rooms: sell it, or buy something new for them. */
function renderGoods() {
  const goods = state.wealth.durables.filter((d) => !ROAD.includes(d.id)), ownedGoods = goods.map(sellButton).join("");
  const worth = goods.reduce((sum, d) => sum + Math.round(d.price * DURABLES[d.id].resale), 0);
  const homeGoods = Object.entries(DURABLES)
    .filter(([id]) => ["bed", "office", "entertainment"].includes(id))
    .map(([id, item]) => wealthButton("durable", id, item.label, `${money(item.price)} · ${durableBenefit(id)} · ${economyText("1 zaman; bir kez alınabilir", "1 decision; single ownership")}`, state.finances.balance < item.price))
    .join("");
  return screenHead("esya") + kunye({ simge: "koltuk", baslik: goods.length ? soz(`${goods.length} parça eşyan var`, `You own ${goods.length} ${goods.length === 1 ? "thing" : "things"}`, `Liczba twoich rzeczy: ${goods.length}`) : soz("Henüz eşyan yok", "You own nothing yet", "Nic jeszcze nie masz"), alt: goods.length ? soz("Hepsini bugün satsan eline geçecek para", "What you would get if you sold it all today", "Tyle dostaniesz, jeśli dziś sprzedasz wszystko") : economyText("Aldığın her eşya odana gelir.", "Everything you buy appears in your room."), tutar: goods.length ? money(worth) : "" }) + `
    ${ownedGoods ? `<section class="panel"><div class="panel-head"><h2>${soz("Sat", "Sell", "Sprzedaj")}</h2><span>${goods.length}</span></div><div class="wealth-grid">${ownedGoods}</div></section>` : ""}
    <section class="panel"><div class="panel-head"><h2>${soz("Eşya al", "Buy things", "Kup rzeczy")}</h2></div><div class="wealth-grid">${homeGoods}${buyButtons((id) => MARKET_OWNERSHIP[id] && !ROAD.includes(MARKET_OWNERSHIP[id]))}</div>${renderResult()}</section>`;
}

function renderEmlak() {
  // One card for one car: what it costs at once, what it costs on credit, what it costs every month.
  const aracKarti = ([id, item]) => {
    const ways = [["vehicle-cash", item.price, soz("Peşin al", "Pay in full", "Zapłać całość")], ["vehicle-finance", Math.ceil(item.price * 0.35), soz("Krediyle al", "Buy on credit", "Kup na kredyt")]].map(([action, need, label]) => {
      const can = getWealthActionAvailability(state, action, id), short = state.finances.balance < need, off = short || !can.ok;
      return `<button class="button" data-wealth-action="${action}" data-wealth-value="${id}" ${off ? "disabled" : ""} title="${escapeText(can.ok ? (short ? soz("Paran yetmiyor", "Not enough money", "Za mało pieniędzy") : "") : can.reason || "")}"><b>${label}</b><small>${action === "vehicle-cash" ? money(need) : soz(`${money(need)} peşinat`, `${money(need)} down`, `${money(need)} wkładu`)}</small></button>`;
    }).join(""), least = Math.ceil(item.price * 0.35), missing = least - state.finances.balance;
    return `<article class="arac-karti"><span class="urun"><img src="${aracResmi(id)}" alt="" loading="lazy" decoding="async" draggable="false"></span><h3>${escapeText(item.label)}</h3><p><b>${money(item.price)}</b><small>${soz(`ayda ${money(item.monthly)} gider`, `${money(item.monthly)} a month to run`, `${money(item.monthly)} miesięcznie`)}</small></p><div class="arac-yol">${ways}</div>${missing > 0 ? `<small class="arac-eksik">${soz(`Peşinat için ${money(missing)} daha lazım.`, `${money(missing)} more for the down payment.`, `Do wkładu brakuje ${money(missing)}.`)}</small>` : ""}</article>`;
  };
  const vehicles = state.wealth.vehicle
    ? wealthButton("vehicle-sell", "current", "Aracı sat", `Tahmini değer ${money(state.wealth.vehicle.currentValue)}`)
    : Object.entries(VEHICLES).map(aracKarti).join("");

  const car = state.wealth.vehicle;
  return screenHead("emlak") + kunye({ simge: "araba", resim: car ? aracResmi(car.tier) : "", baslik: car ? escapeText(VEHICLES[car.tier].label) : "Araç yok", alt: car ? soz("Garajında bir araç var.", "There is a car in your garage.", "W garażu stoi auto.") : soz("Otobüs de bir hayat dersidir.", "The bus teaches you things too.", "Autobus też uczy życia."), tutar: car ? money(car.currentValue) : "" }) + `
    <section class="panel"><div class="panel-head"><h2>${car ? "Araba" : soz("Araç al", "Buy a vehicle", "Kup pojazd")}</h2></div><div class="${car ? "wealth-grid" : "arac-raf"}">${vehicles}</div></section>
    <section class="panel"><div class="panel-head"><h2>${soz("İki teker ve bakım", "Two wheels and upkeep", "Dwa kółka i serwis")}</h2></div><div class="wealth-grid">${state.wealth.durables.filter((d) => ROAD.includes(d.id)).map(sellButton).join("")}${buyButtons((id) => ROAD.includes(MARKET_OWNERSHIP[id]) || ROAD_CARE.includes(id))}</div>${renderResult()}</section>`;
}

function renderMarket() {
  const groups = {};
  for (const [id, item] of Object.entries(MARKET)) {
    if (MARKET_OWNERSHIP[id] || ROAD_CARE.includes(id) || item.risk === "gambling" || !marketAvailableInYear(state, item)) continue;
    const cat = item.category || "Diğer";
    if (!groups[cat]) groups[cat] = [];
    groups[cat].push([id, item]);
  }
  const hasOther = Object.keys(groups).some((cat) => marketShelfId(cat) === "diger");
  const shelves = [...MARKET_SHELVES, ...(hasOther ? [{ id: "diger", label: "Diğer" }] : [])].filter((shelf) =>
    Object.keys(groups).some((cat) => marketShelfId(cat) === shelf.id),
  );
  const daramcikOpen = marketShelf === "daramcik";
  const open = daramcikOpen ? "daramcik" : shelves.some((shelf) => shelf.id === marketShelf) ? marketShelf : shelves[0].id;
  const visible = daramcikOpen ? [] : Object.entries(groups).filter(([cat]) => marketShelfId(cat) === open);
  const lang = window.tlabI18n?.getLang?.() || "tr";
  const daramcikLabel = { tr: "Mahalle & Gece", en: "Neighbourhood & Night", pl: "Dzielnica i noc" }[lang] || "Mahalle & Gece";
  return screenHead("market") + `<p class="context-note">${soz("Temel giderlerin aylık bütçende. Buradakiler ek harcamadır.", "Your basic costs are in the monthly budget. Everything here is extra.", "Podstawowe wydatki są w budżecie. Tu kupujesz dodatki.")} <span>${escapeText(periodContext(state).label)}</span>.</p>
    <div class="market-shelves" role="tablist" aria-label="Çarşı rafları">${shelves.map((shelf) => `<button type="button" class="button button-quiet${shelf.id === open ? " is-active" : ""}" data-market-shelf="${shelf.id}" aria-pressed="${shelf.id === open}">${escapeText(shelf.label)}</button>`).join("")}<button type="button" class="button button-quiet${daramcikOpen ? " is-active" : ""}" data-market-shelf="daramcik" aria-pressed="${daramcikOpen}" data-i18n-skip>${escapeText(daramcikLabel)}</button></div>
    ${daramcikOpen ? `${notice ? renderResult() : ""}${renderDaramcikShelf(state, { escapeText, lang, without: BET_COUNTERS })}` : ""}
    <div class="carsi-raflar">${visible.map(([cat, rows]) => `<section class="panel"><div class="panel-head"><h2>${escapeText(cat)}</h2><span>${rows.length}</span></div><div class="wealth-grid">${rows.map(([id, item]) => wealthButton("spend", id, item.label, `${money(item.cost)} · ${marketEffectText(state, id)}`)).join("")}</div></section>`).join("")}</div>`;
}

function renderBody() {
  const recovering = isWorkRecovering(state);
  const job = recovering ? null : getJobById(state.career.jobId);
  const commute = recovering ? {label: ({tr:"İşe ara verildi",en:"Work paused",pl:"Przerwa w pracy"})[window.tlabI18n?.getLang?.() || "tr"] || "Work paused", detail:""} : currentCommuteExplanation();
  const educationProgress = getEducationProgress(state);
  return `<div class="workspace-head"><div><p class="eyebrow">BEDEN</p><h1>Fiziksel ve zihinsel durum</h1></div>${renderWeekControl()}</div>
    ${renderBodyVisual(state, {
      selected: selectedBodyRegion,
      risk: bodyRiskText(),
      care: state.body?.warningAvailable || getKnownBodyConditions(state).length ? getBodyCareContext(state) : "",
      actions: getAvailableDecisions(state).filter(decision => ["rest", "exercise", "body-care"].includes(decision.id)).map(decision => {
        const check = canApplyDecision(state, decision.id);
        return `<button class="button decision" data-decision="${decision.id}" ${check.ok ? "" : "disabled"} title="${escapeText(check.reason || "")}"><strong>${escapeText(decision.title)}</strong><small>${escapeText(decision.detail)}</small>${renderDecisionTags(decision.id)}${!check.ok ? `<small>${escapeText(check.reason)}</small>` : ""}</button>`;
      }).join(""),
    })}
    <section class="detail-summary panel">
      <div><span>İş yükü</span><strong>${escapeText(lifeLabel(job?.load || 0))}</strong></div>
      <div><span>Ulaşım yükü</span><strong>${escapeText(commute.label)}</strong><small>${escapeText(commute.detail)}</small></div>
      <div><span>Eğitim yükü</span><strong>${educationProgress ? escapeText(getIntensityLabel(educationProgress.intensity)) : "Yok"}</strong>${educationProgress ? `<small>Enerji ${educationProgress.weeklyLoad.energy} · Stres +${educationProgress.weeklyLoad.stress}</small>` : ""}</div>
    </section>`;
}

function renderHistory() {
  const entries = [...state.events.history].reverse().slice(0, 60);
  return screenHead("history") + `<section class="panel"><div class="panel-head"><h2>Yaşananlar</h2><span>${state.events.history.length}</span></div><ul class="satirlar olaylar">${entries.length ? entries.map((entry) => {
    const definition = getEventDefinition(entry.eventId), choice = definition?.choices.find((item) => item.id === entry.choiceId), kim = olayYeri(entry.eventId).kim;
    return `<li class="satir"><span class="vesika">${portre(gorunumOf(state, kim || "sen"))}</span><span class="satir-ad"><strong>${escapeText(definition ? eventTitle(definition) : "Bir olay")}</strong>${choice ? `<small>${escapeText(eventChoiceLabel(definition, choice).split(" · ")[0])}</small>` : ""}</span><span class="satir-son"><small>${escapeText(weeksAgoLabel(entry.week))}</small></span></li>`;
  }).join("") : `<li class="empty">Henüz kayıtlı bir yaşam olayı yok.</li>`}</ul></section>`;
}

function renderYearbook() {
  const years = [...state.yearlyHistory].reverse();
  return screenHead("yearbook") + omurCizgisi(state, money) + `<section class="panel"><div class="panel-head"><h2>Yıl özetleri</h2><span>${years.length}</span></div>${
      years.length
        ? years
            .map((year) => {
              const net = year.endingBalance - year.startingBalance;
              const job =
                year.career?.retirementStatus === "retired"
                  ? "Emekli"
                  : year.career?.jobId
                    ? getJobById(year.career.jobId)?.title || "İş kaydı"
                    : "İşsiz";
              const home = year.housing?.homeId
                ? getHomeById(year.housing.homeId)?.title || "Konut kaydı"
                : null;
              const education = year.education?.level
                ? getEducationLevelLabel(year.education.level)
                : null;
              const health = year.health;
              const relationshipSummary = Object.entries(year.relationships || {})
                .map(([personId, value]) => {
                  const person = getPerson(state, personId);
                  return person ? `${person.name} ${value}` : null;
                })
                .filter(Boolean)
                .slice(0, 3);
              const details = [
                `İş: ${job}`,
                year.netWorth
                  ? `Net servet: ${money(year.netWorth.total)} · yatırım ${money(year.netWorth.investments)} · gayrimenkul ${money(year.netWorth.property)} · borç ${money(year.netWorth.debt)}`
                  : null,
                year.lifestyle
                  ? `Hayat düzeni: ${LIFESTYLE_TIERS[year.lifestyle]?.label || "İdare eder"}`
                  : null,
                home ? `Konut: ${home}` : null,
                education ? `Eğitim: ${education}` : null,
                health
                  ? `Beden: enerji ${health.end?.energy ?? health.energy} · stres ${health.end?.stress ?? health.stress} · sağlık ${health.end?.health ?? health.health}`
                  : null,
                health?.start
                  ? `Yıl başı sağlık ${health.start.health} · yıl sonu sağlık ${health.end.health}`
                  : null,
                health?.conditions?.length
                  ? health.conditions
                      .filter((item) => item.name && item.outcome)
                      .map((item) => `${item.name} — ${item.outcome}`)
                      .join(" · ")
                  : null,
                Number.isInteger(year.knownObligations)
                  ? `Bilinen açık mesele: ${year.knownObligations}`
                  : null,
                Number.isInteger(year.meaningfulEvents)
                  ? `Önemli olay: ${year.meaningfulEvents}`
                  : null,
                year.priorities?.length
                  ? `Öncelikler: ${year.priorities.map((id) => PRIORITY_OPTIONS[id] || id).join(" · ")}`
                  : null,
                year.priorityReflection?.length
                  ? `Yılın karşılığı: ${year.priorityReflection.join(" · ")}`
                  : null,
                relationshipSummary.length ? `İlişkiler: ${relationshipSummary.join(" · ")}` : null,
                year.household?.partnerName
                  ? `Ortak yaşam: ${year.household.partnerName} · ${year.household.status} · ${year.household.residence}`
                  : null,
                year.parenting?.children?.length ? year.parenting.children.join(" · ") : null,
                year.parenting?.pregnancy || null,
                year.parenting?.births?.length ? year.parenting.births.join(" · ") : null,
                year.household?.milestones?.length ? year.household.milestones.join(" · ") : null,
                year.career?.milestones?.length
                  ? `Kariyer: ${year.career.milestones.join(" · ")}`
                  : null,
              ].filter(Boolean);
              return kat(`${year.year}`, `<p class="context-note">Başlangıç ${money(year.startingBalance)} · Bitiş ${money(year.endingBalance)} · Net ${net >= 0 ? "+" : ""}${money(net)}</p>${year.importantMemories.length ? `<div class="history">${year.importantMemories.map((text) => `<p class="memory">${escapeText(text)}</p>`).join("")}</div>` : ""}${details.length ? `<ul class="yil-ayrinti">${details.map((text) => `<li>${/^(?:Eğitim|İlişkiler): /.test(text) ? text.split(": ").map((part) => `<span>${escapeText(part)}</span>`).join(": ") : escapeText(text)}</li>`).join("")}</ul>` : ""}`, { sayi: `<span class="${net >= 0 ? "iyi" : "kotu"}">${net >= 0 ? "+" : "−"}${money(Math.abs(net))}</span>`, acik: year === years[0] });
            })
            .join("")
        : `<p class="empty">İlk yıl tamamlandığında burada bir dosya oluşacak.</p>`
    }</section>`;
}

function renderCharacter() {
  const job = getJobById(state.career.jobId);
  const home = getHomeById(state.household.homeId);
  const partner = state.social.currentPartnerNpcId
    ? getPerson(state, state.social.currentPartnerNpcId)
    : null;
  const closest = [...state.people].sort(
    (a, b) => state.relationships[b.id] - state.relationships[a.id],
  )[0];
  const background = state.player.background || {};
  const tendencyRows = [
    ["risk", "Risk yaklaşımı"],
    ["discipline", "Düzen"],
    ["sociability", "Sosyallik"],
    ["frugality", "Harcama"],
  ];
  const priorities = state.yearlyPlan?.year === state.time.year ? state.yearlyPlan.priorities : [];
  const jobName = state.career.retirement?.status === "retired" ? "Emekli" : job?.title || "İşsiz";
  const dogum = tarihParca(state.player.birthDate), look = gorunumOf(state, "sen"), isYer = state.career.retirement?.status === "retired" || !job ? "" : isResmi(job.id);
  const kart = (view, resim, simge, ad, deger, alt = "") => `<button type="button" class="hayat-kart" data-view="${view}">${resim ? `<img src="${resim}" alt="" loading="lazy" decoding="async" draggable="false">` : `<i>${ikon(simge)}</i>`}<span><small>${ad}</small><b>${deger}</b>${alt ? `<em>${alt}</em>` : ""}</span></button>`;
  return screenHead("character") + `<section class="ben"><div class="ben-boy">${portre(look, { ruh: ruhHali(state), tam: true })}</div><div class="ben-yazi">
      <h2>${escapeText(state.player.name)}</h2><p>${soz(`${state.player.age} yaşında`, `${state.player.age} years old`, `${state.player.age} lat`)}, <span>${escapeText(getPlayerLifeStage(state).label)}</span></p>
      <div class="ben-olcu">${olcer("Enerji", state.health.energy, { kotu: state.health.energy <= 35 })}${olcer("Stres", state.health.stress, { kotu: state.health.stress >= 65 })}${olcer("Sağlık", state.health.health, { kotu: state.health.health <= 35 })}</div>
      <div class="ben-kartlar">${kart("career", isYer, "is", "İş", escapeText(jobName), state.career.pendingJob ? `${escapeText(getJobById(state.career.pendingJob.jobId)?.title || "")} bekleniyor` : job && state.career.retirement?.status !== "retired" ? soz(`ayda ${money(getMonthlyEmploymentIncome(state))}`, `${money(getMonthlyEmploymentIncome(state))} a month`, `${money(getMonthlyEmploymentIncome(state))} miesięcznie`) : "")}
        ${kart("education", okulResmi(state.education.active?.pathId || "university"), "okul", "Eğitim", escapeText(getEducationLevelLabel(state.education.level)), state.education.active ? "Devam ediyor" : "")}
        ${kart("home", evResmi(state, state.household.homeId), "ev", "Yaşam yeri", oturulanBina(state) < 0 ? escapeText(home.title) : escapeText(binaAdi(oturulanBina(state))), escapeText(state.player.city))}
        ${kart("relationships", "", "kalp", "İlişki durumu", partner ? escapeText(partner.name) : "Sevgili yok", partner ? escapeText(getHouseholdSummary(state).status) : "")}
        ${kart("people", "", "insanlar", "En yakın", escapeText(closest.name))}
        ${kart("finance", "", "para", "Nakit", money(state.finances.balance))}</div>
      <p class="ben-dogum">${soz(`Doğum tarihin ${dogum.gun} ${dogum.ay} ${dogum.yil}`, `Born on ${dogum.gun} ${dogum.ay} ${dogum.yil}`, `Data urodzenia: ${dogum.gun} ${dogum.ay} ${dogum.yil}`)}</p></div></section>
    <section class="panel"><div class="panel-head"><h2>Hayata başladığın yer</h2></div>
      <p class="context-note">${escapeText(BACKGROUND_OPTIONS.family[background.family] || "Destekleyici aile")} · ${escapeText(BACKGROUND_OPTIONS.economic[background.economic] || "Mütevazı başlangıç")} · ${escapeText(BACKGROUND_OPTIONS.education[background.education] || "Genel lise")} · ${escapeText(BACKGROUND_OPTIONS.social[background.social] || "Yakın çevre")}</p>
      <div class="detail-summary">${tendencyRows.map(([key, label]) => `<div><span>${label}</span><strong>${escapeText(getTendencyLabel(key, state.player.tendencies?.[key] ?? 50))}</strong><small>${state.player.tendencies?.[key] ?? 50}/100</small></div>`).join("")}</div>
    </section>
    <section class="panel"><div class="panel-head"><div><p class="eyebrow">YILLIK ÖNCELİKLER</p><h2>${state.yearlyPlan?.year || state.time.year} yılı</h2></div></div>
      ${priorities.length ? `<p class="context-note">${priorities.map((id) => escapeText(PRIORITY_OPTIONS[id])).join(" · ")}</p>` : `<p class="empty">Bu yıl için henüz bir öncelik seçmedin.</p>`}
      <form id="yearly-plan-form" class="priority-form"><div class="priority-options">${Object.entries(
        PRIORITY_OPTIONS,
      )
        .map(
          ([id, label]) =>
            `<label><input type="checkbox" name="priority" value="${id}" ${priorities.includes(id) ? "checked" : ""}> ${escapeText(label)}</label>`,
        )
        .join(
          "",
        )}</div><button class="button button-quiet" type="submit">Öncelikleri kaydet</button></form>
    </section>`;
}

// "job-start" burada ayrıca listelenmez; aşağıda pendingJob üzerinden daha ayrıntılı gösterilir.

function renderCalendar() {
  const monthly = getMonthlySummary(state), weeksLeftInMonth = WEEKS_PER_MONTH - state.time.weekOfMonth + 1, educationProgress = getEducationProgress(state), rows = [];
  if (state.career.pendingJob) rows.push([state.career.pendingJob.startWeek, `${escapeText(getJobById(state.career.pendingJob.jobId)?.title || "Yeni iş")} başlıyor`, escapeText(weeksAheadLabel(state.career.pendingJob.startWeek))]);
  if (educationProgress) rows.push([state.time.absoluteWeek + educationProgress.remainingWeeks, `${escapeText(educationProgress.path.displayName)} tamamlanıyor`, `${educationProgress.remainingWeeks} hafta içinde`]);
  for (const item of getKnownOpenCases(state)) rows.push([item.dueWeek, escapeText(openCaseLabel(item)), escapeText(weeksAheadLabel(item.dueWeek))]);
  if (state.military?.applicable && state.military.status === "pending" && state.military.dueWeek) rows.push([state.military.dueWeek, "Askerlik yükümlülüğü", escapeText(weeksAheadLabel(state.military.dueWeek))]);
  const debts = getAllPersonalDebts();
  rows.sort((a, b) => a[0] - b[0]);
  return screenHead("calendar") + `<div class="takvim-iki"><div>${ayTakvimi(state, rows.map((row) => row[0]), weeksLeftInMonth)}</div><div>
    <section class="panel"><div class="panel-head"><h2>Yaklaşan tarihler</h2><span>${rows.length + debts.length}</span></div>${rows.map(([, label, when]) => `<p class="open-case"><b>${label}</b><span>${when}</span></p>`).join("")}${debts.map(({ person, debt }) => `<p class="open-case"><b>${escapeText(person.name)}: ${money(debt.payload.amount)} borçlu</b><span>Bekleniyor</span></p>`).join("")}${rows.length + debts.length ? "" : `<p class="empty">Şu anda bilinen bir yükümlülüğün yok.</p>`}</section>
    <section class="panel"><div class="panel-head"><h2>Düzenli tahsilat</h2></div><p class="context-note">${weeksLeftInMonth} hafta sonra ay kapanır: ${money(monthly.income)} gelir, ${money(monthly.expenses)} gider işlenecek.</p>${gelirGider(monthly)}</section></div></div>`;
}

function phraseText(value) {
  return window.tlabI18n?.phrase?.(value) ?? value;
}

/**
 * Olay metni. Taşınan içerik kendi EN karşılığını olay tanımında taşır; kısa
 * ve genel etiketleri ("Ara", "Git") site geneli sözlüğe koymak başka oyunların
 * metinlerini de çevireceği için bilinçli olarak olaya bağlı tutuldu.
 * TR kanonik: EN yoksa mevcut sözlük davranışı aynen sürer.
 */
// Stories with a line of their own in ekran/metin.js; {1500} becomes money of the year.
const withMoney = (text) => String(text).replace(/\{(\d+)\}/g, (_, amount) => money(Number(amount)));
function eventTitle(definition) {
  const own = olayMetni(definition.id);
  if (own) return own[0];
  if (window.tlabI18n?.contentLang?.() === "en" && definition.en?.title) return gameplayText(definition.en.title);
  return gameplayText(phraseText(definition.title));
}
/** Notices keep a story as "title: choice" in Turkish; the stories teach the dictionary their own English, and Polish follows it. */
(function teachStories(phrases) {
  if (!phrases) return;
  const teach = (tr, en) => { if (tr && en && tr !== en && !Object.hasOwn(phrases, tr)) phrases[tr] = en; };
  for (const story of EVENT_DEFINITIONS) {
    teach(story.title, story.en?.title);
    for (const choice of story.choices || []) teach(choice.label, story.en?.choices?.[choice.id]);
  }
})(window.tlabI18n?.PHRASE);
/** A past choice that came back: the story's own title and what was chosen (older saves kept only the id). */
function yankiAdi(echo) {
  const [, story, picked] = /^lc-echo:([^:]+):([^:]+):/u.exec(echo.id || "") || [], id = story || /life_depth_\w+/u.exec(echo.text)?.[0];
  const definition = id ? getEventDefinition(id) : LIFE_DEPTH_EVENTS.find((item) => item.title === echo.text), choice = definition?.choices.find((item) => item.id === picked);
  return definition ? `${eventTitle(definition)}${choice ? `, ${eventChoiceLabel(definition, choice).split(" · ")[0]}` : ""}` : phraseText(echo.text);
}
/** Money that moved because of a story carries the story's title on the statement. */
function kalemAdi(label) {
  const title = /^(.+) işlemi$/u.exec(label)?.[1], definition = title && EVENT_DEFINITIONS.find((item) => item.title === title);
  return definition ? eventTitle(definition) : label;
}
function eventBody(definition) {
  // A story that comes back is told another way the next time.
  const own = olayMetni(definition.id, state.events.history.filter((entry) => entry.eventId === definition.id).length);
  if (own) return withMoney(own[1]);
  if (window.tlabI18n?.contentLang?.() === "en" && definition.en?.text) return gameplayText(definition.en.text);
  return gameplayText(phraseText(definition.text));
}
function eventChoiceLabel(definition, choice) {
  const own = olayMetni(definition.id)?.[2]?.[choice.id];
  if (own) return [withMoney(own), ...phraseText(choice.label).split(" · ").slice(1)].join(" · ");
  if (window.tlabI18n?.contentLang?.() === "en" && definition.en?.choices?.[choice.id])
    return definition.en.choices[choice.id];
  return gameplayText(phraseText(choice.label));
}

function householdChoiceDescription(definition, choice) {
  if (!definition.household) return "";
  const availability = getEventChoiceAvailability(state, choice.id);
  if (!availability.ok) return availability.reason;
  if (definition.id === "marriage_commitment" && choice.id !== "cancel") {
    const q = weddingQuote(state, choice.id);
    return q ? `Hazırlık ${money(q.gross)} · aile desteği ${money(q.familyContribution)} · peşin ${money(q.cashNeeded)}.${q.credit ? ` Kredi toplam ${money(q.credit.total)}, ${q.credit.months} ay × ${money(Math.ceil(q.credit.total/q.credit.months))}.` : ""} Takı garanti değil; altın Finans portföyünde kalır.` : "";
  }
  if(definition.id === "cohabitation_move" && getHomeById(choice.id)) return `Taşınma ${money(state.household.homeId===choice.id?0:Math.round(getMoveCost(choice.id)*locationCosts(state).rent))} · haftandan bir aktivite.`;
  const cost = householdChoiceCost(state, definition.id, choice.id);
  return cost ? `Hazırlık gideri ${money(cost)} · haftandan bir aktivite.` : "";
}

function renderEvent() {
  if (!state.events.active) return "";
  const base = getEventDefinition(state.events.active.eventId);
  // Bağlam boşken metni olduğu gibi bırak: sondaki boşluk, sözlük aramasını
  // (tam eşleşme) kaçırdığı için EN çevirisini sessizce devre dışı bırakıyordu.
  const eventContext = adultEventContext(state);
  const own = base && olayMetni(base.id), definition = base && { ...base, text: eventContext && !own ? `${base.text} ${eventContext}` : base.text };
  if (!definition) return "";
  const bodyContext = [own ? eventContext : "", getBodyEventContext(state, definition)].filter(Boolean).join(" ");
  return olayHtml(state, {
    id: definition.id, title: eventTitle(definition), body: eventBody(definition), extra: bodyContext ? phraseText(bodyContext) : "",
    choices: definition.choices.map((choice) => {
      const check = getEventChoiceAvailability(state, choice.id);
      return { id: choice.id, label: eventChoiceLabel(definition, choice), etki: secimEtkileri(state, choice), summary: getChoiceEffectSummary(choice), note: householdChoiceDescription(definition, choice), ok: check.ok, reason: check.reason };
    }),
  }, { money, text: phraseText, bekle: weekRunning });
}

/** The question of the year, the closing page of a finished life, or one line about where it began. */
function renderScenarioPanel() {
  const scenario = state?.world?.scenario;
  if (!scenario) return "";
  if (scenario.pendingEvent) return yilKarari(scenario.pendingEvent);
  if (scenario.completed) return yasamOzeti(scenario.final || {}, HISTORICAL_END_DATE, { money, cizgi: omurCizgisi(state, money) });
  return activeView === "history" ? yilSeridi(scenario, HISTORICAL_END_DATE) : "";
}

function screenHead(view) { return `<div class="workspace-head"><div><h1>${escapeText(screenTitle(view, window.tlabI18n?.getLang?.()))}</h1></div>${renderWeekControl()}</div>`; }
function renderSaves() {
  const active = getActiveSlot(localStorage);
  const cards = listSlots(localStorage).map((slot) => {
    const here = slot.slot === active, life = here ? state : slot.empty ? null : peekSlot(localStorage, slot.slot);
    const button = `<button class="button" data-load-slot="${slot.slot}" ${slot.empty || here ? "disabled" : ""}>${here ? soz("Şu an açık", "Playing now", "Teraz grasz") : slot.empty ? soz("Boş", "Empty", "Pusty") : soz("Aç", "Open", "Otwórz")}</button>`;
    if (!life) return `<li class="kayit-kart bos"><div class="kayit-resim">${ikon("kayit")}</div><h2>${soz(`Kayıt yeri ${slot.slot}`, `Slot ${slot.slot}`, `Zapis ${slot.slot}`)}</h2><p>${soz("Burada yeni bir hayat başlayabilir.", "A new life could start here.", "Tu może zacząć się nowe życie.")}</p>${button}</li>`;
    const day = tarihParca(life.time.date), age = life.player.age, cash = paraDili(formatPeriodMoney(life.finances.balance, economyYear(life), life.time.date));
    return `<li class="kayit-kart${here ? " is-current" : ""}"><div class="kayit-resim"><img src="${evResmi(life, life.household?.homeId || "family")}" alt="" draggable="false"><span class="vesika">${portre(gorunumOf(life, "sen"))}</span></div><h2>${escapeText(slot.name)}</h2><p>${soz(`${age} yaşında · ${day.ay} ${day.yil}`, `Aged ${age} · ${day.ay} ${day.yil}`, `Wiek ${age} · ${day.ay} ${day.yil}`)}</p><strong>${escapeText(cash)}</strong><small>${soz(`${slot.week}. hafta`, `Week ${slot.week}`, `Tydzień ${slot.week}`)}</small>${button}</li>`;
  }).join("");
  return screenHead("saves") + `<section class="kayit-ekrani"><ul>${cards}</ul><p class="context-note">${soz("Kayıtların bu tarayıcıda durur. Oyun her karardan sonra kendi kaydeder.", "Your saves stay in this browser. The game saves by itself after every decision.", "Zapisy są w tej przeglądarce. Gra zapisuje się sama po każdej decyzji.")}</p><button class="button button-quiet action-footer" data-open-main="">${soz("Başlangıç ekranı ve yeni oyun", "Title screen and new game", "Ekran startowy i nowa gra")}</button></section>`;
}

function renderSettings() {
  const lang = window.tlabI18n?.getLang?.() || "tr", stage = sahneTercihi();
  const choice = (list, attribute, current) => `<div class="secenek dikey" role="group">${list.map(([id, label, note, sign]) => `<button class="button" ${attribute}="${id}" aria-pressed="${id === current}">${sign ? ikon(sign) : ""}<span>${label}${note ? `<small>${note}</small>` : ""}</span></button>`).join("")}</div>`;
  return screenHead("settings") + `<div class="ayarlar"><section class="panel"><h2>${soz("Evin görünüşü", "How your home looks", "Wygląd domu")}</h2>${choice([["oto", soz("Kendi seçsin", "Automatic", "Automatycznie"), soz("Cihazına uygun olanı oyun seçer.", "The game picks what suits your device.", "Gra wybierze to, co pasuje do urządzenia."), "ayar"], ["3b", soz("Canlı oda", "Moving scene", "Żywa scena"), soz("Ev, insanlar ve ışık hareket eder.", "The home, the people and the light move.", "Dom, ludzie i światło się poruszają."), "ev"], ["resim", soz("Durgun resim", "Still picture", "Obraz"), soz("Telefonun ısınıyor ya da takılıyorsa bunu seç.", "Pick this if your phone gets warm or slow.", "Wybierz, jeśli telefon się grzeje lub zwalnia."), "fotograf"]], "data-sahne-secimi", stage)}<p class="context-note">${soz("Hareketleri azaltmak için cihazının ayarını kullanabilirsin.", "Your device setting for reduced motion is respected.", "Gra respektuje ustawienie ograniczenia ruchu.")}</p></section>
    <section class="panel"><h2>${soz("Dil", "Language", "Język")}</h2>${choice([["tr", "Türkçe"], ["en", "English"], ["pl", "Polski"]], "data-settings-language", lang)}</section>
    <section class="panel"><h2>${soz("Oyun", "Game", "Gra")}</h2><label class="life-nav-remember"><input type="checkbox" data-remember-screen="">${soz("Son açtığım ekrandan başla", "Start from the last screen", "Zaczynaj od ostatniego ekranu")}</label><div class="screen-links"><button class="button button-quiet" data-view="saves">${ikon("kayit")}${escapeText(screenTitle("saves", lang))}</button><button class="button button-quiet" data-open-help="">${ikon("yardim")}${soz("Nasıl oynanır?", "How to play?", "Jak grać?")}</button></div></section></div>`;
}

/** One live word for every entry of the telephone. */
function telefonBilgisi() {
  const car = state.wealth.vehicle, partner = state.social.currentPartnerNpcId && getPerson(state, state.social.currentPartnerNpcId), here = currentDistrict(state);
  return { banks: money(netWorth(state).bank || 0), emlak: car ? escapeText(VEHICLES[car.tier].label) : soz("araç yok", "no car", "brak auta"), esya: soz(`${state.wealth.durables.length} eşyan var`, `${state.wealth.durables.length} owned`, `masz: ${state.wealth.durables.length}`), city: escapeText(here ? here.name : state.player.city), home: `${money(getMonthlySummary(state).housing)} / ${soz("ay", "month", "mies.")}`, people: String(state.people.filter((person) => !person.deceased).length), relationships: partner ? escapeText(partner.name) : "", calendar: tarihParca(state.time.date).ay };
}
/** Who could be called, and what the telephone has to say: the home screen and the device read the same list. */
function telefonDurumu(count = 4) {
  const calls = hizliArama(state, state.people.filter(ayniEv).map((person) => person.id), count), cases = inboxCases(state);
  return { calls, waiting: cases.length, notes: bildirimler(state, { money, calls, urgent: cases.filter((row) => row.rank <= 1).length }) };
}
function renderPhone() {
  const { calls, waiting, notes } = telefonDurumu();
  const todo = getAvailableDecisions(state).filter((d) => TELEFONDAN.includes(d.id) && canApplyDecision(state, d.id).ok).sort((a, b) => TELEFONDAN.indexOf(a.id) - TELEFONDAN.indexOf(b.id)).slice(0, 3);
  return screenHead("telefon") + telefonHtml(state, { money, alt: telefonBilgisi(), badges: { inbox: waiting || "" }, calls, notes, todo, result: notice ? renderResult() : "" });
}
/** Beside the device on wide screens, below it on phones: people worth a call and the last news. */
function phoneSide() {
  const { calls } = telefonDurumu(5), news = recentNotices(state).slice(0, 5);
  return `<aside class="tel-yani"><section class="panel"><div class="panel-head"><h2>${soz("Kimi arasan?", "Who could you call?", "Do kogo zadzwonić?")}</h2></div>${calls.map(({ person }) => personRow(person, "data-open-person")).join("") || `<p class="empty">${soz("Herkes zaten yanında.", "Everybody is already with you.", "Wszyscy są już przy tobie.")}</p>`}</section>
    <section class="panel"><div class="panel-head"><h2>${soz("Son haberler", "Latest news", "Ostatnie wieści")}</h2></div>${news.map((memory) => `<p class="memory">${escapeText(gameplayText(memory.text))} <small>${memory.year}</small></p>`).join("") || `<p class="empty">${soz("Henüz haber yok.", "No news yet.", "Na razie brak wieści.")}</p>`}</section></aside>`;
}
let watchFace = "halka";
function renderWatch() {
  const todo = getAvailableDecisions(state).filter((d) => SAATTEN.includes(d.id) && canApplyDecision(state, d.id).ok).sort((a, b) => SAATTEN.indexOf(a.id) - SAATTEN.indexOf(b.id));
  return screenHead("saat") + saatHtml(state, { face: watchFace, last: lastWeek, todo, unread: telefonDurumu().notes.length, money, result: notice ? renderResult() : "" });
}
function renderGambling() {
  const bets = Object.entries(MARKET).filter(([, item]) => item.risk === "gambling" && marketAvailableInYear(state, item)).map(([id, item]) => wealthButton("spend", id, item.label, `${money(item.cost)} · ${marketEffectText(state, id)}`)).join("");
  return screenHead("kumar") + kumarHtml(state, { money, bets, result: notice ? renderResult() : "", tables: renderDaramcikShelf(state, { escapeText, lang: window.tlabI18n?.getLang?.() || "tr", only: BET_COUNTERS }) });
}

/** The state's side of the life: papers, petitions and the four offices (ekran/evatandas.js). */
function renderEvatandas() {
  const job = getJobById(state.career.jobId), car = state.wealth.vehicle, lang = window.tlabI18n?.getLang?.() || "tr";
  const todo = getAvailableDecisions(state).filter((d) => DILEKCELER.includes(d.id) && canApplyDecision(state, d.id).ok).sort((a, b) => DILEKCELER.indexOf(a.id) - DILEKCELER.indexOf(b.id));
  return screenHead("evatandas") + evatandasHtml(state, { money, akilli: telefonTuru(state) === "akilli", todo, result: notice ? renderResult() : "", sicil: daramcikSicili(state),
    ad: { is: job ? escapeText(job.title) : "", okul: escapeText(getEducationLevelLabel(state.education.level)), ev: escapeText(getHomeById(state.household.homeId).title), arac: car ? escapeText(VEHICLES[car.tier].label) : "" },
    counters: renderDaramcikShelf(state, { escapeText, lang, only: KURUMLAR }) });
}

const VIEW_RENDERERS = {
  evatandas: renderEvatandas,
  telefon: renderPhone,
  saat: renderWatch,
  esya: renderGoods,
  kumar: renderGambling,
  dashboard: renderDashboard,
  city: () => screenHead("city") + renderLocationPanel(),
  decisions: () => renderDashboard("decisions"),
  goals: () => renderDashboard("goals"),
  saves: renderSaves,
  settings: renderSettings,
  inbox: renderInbox,
  career: renderCareer,
  education: renderEducation,
  people: renderPeopleScreen,
  relationships: renderRelationshipsOverview,
  home: renderHomes,
  finance: renderFinance,
  banks: renderBanks,
  emlak: renderEmlak,
  market: renderMarket,
  body: renderBody,
  history: renderHistory,
  yearbook: renderYearbook,
  character: renderCharacter,
  calendar: renderCalendar,
};

/** Closes the week with the engine and keeps what it changed for the back of the leaf. */
function endWeek({ keepRoutine = false } = {}) {
  const before = weekStartSnapshot || snapshotWeekState(state), date = state.time.date, week = state.time.absoluteWeek, chosen = [...state.weekly.selectedIds];
  const result = advanceWeek(state);
  if (!result.ok) { notice = result.messages.join(" "); return false; }
  if (!keepRoutine && chosen.length) rutinYaz(getActiveSlot(localStorage), chosen);
  const daramcikNote = processDaramcikWeek(state);
  const changes = summarizeWeek(before, state);
  const banners = [state.flags?.partnerMonth?.banner, state.flags?.risk?.banner, state.flags?.askerlik?.banner, state.flags?.icra?.banner, state.flags?.calendar?.banner, state.flags?.pocket?.banner]
    .filter((banner) => banner?.text && banner.week === state.time.absoluteWeek).map((banner) => banner.text);
  const notes = [...banners, ...(daramcikNote ? [localizeDaramcik(daramcikNote, window.tlabI18n?.getLang?.() || "tr")] : [])];
  const lines = changes.map((change) => describeWeeklyChange(change)).filter(Boolean);
  notice = [...notes, lines.length ? lines.join(" · ") : "Sakin bir hafta geçti."].join(" ");
  lastWeek = { week, date, sayi: 1, changes, notes, lines: [...notes, ...lines] };
  openPaper = "";
  weekStartSnapshot = null;
  return true;
}

// While the days run through the room, a story that waits at the end stays closed.
let weekRunning = false;
function passWeek(leaf, seconds) {
  const calm = !window.matchMedia || matchMedia("(prefers-reduced-motion: reduce)").matches, ended = Boolean(state.lifetime?.death);
  weekRunning = !calm && !ended && activeView === "dashboard" && Boolean(state.events.active) && Boolean(leaf?.animate);
  render();
  yapragiKopar(leaf, app);
  const days = ended ? null : sahne.hafta(seconds);
  if (!weekRunning) return;
  const pause = (ms) => new Promise((done) => setTimeout(done, ms));
  Promise.race([Promise.all([days, pause(560)]), pause(seconds * 1000 + 700)]).then(() => { if (!weekRunning) return; weekRunning = false; render(); });
}

function render() {
  if (!state) { jobStartOutcome = null; return startScreen(loadGame(localStorage)); }
  kardesinAdi(state.people.find((person) => person.id === "kardes")?.name || "Deniz");
  if (jobStartOutcome && notice !== jobOutcomeNotice) jobStartOutcome = null;
  if (!weekStartSnapshot) weekStartSnapshot = snapshotWeekState(state);
  const terminal = Boolean(state.lifetime?.death);
  let workspace = terminal
    ? renderLifetimeTerminal(state, money)
    : (activeView === "dashboard" ? "" : renderTabs(activeView, window.tlabI18n?.getLang?.() || "tr", telefonSimgesi(state))) + (activeView === "dashboard" || (state.world?.scenario?.pendingEvent && activeView !== "decisions") ? "" : renderScenarioPanel()) + (VIEW_RENDERERS[activeView] || renderDashboard)() +
      (activeView === "character" ? renderLineage(state) : "");
  // Keep this one result outside person inspectors and collapsed finance ledgers.
  if (jobStartOutcome) workspace = renderJobResult() + workspace;
  const language = window.tlabI18n?.getLang?.() || "tr", home = evDonemi(state);
  const cases = terminal ? [] : inboxCases(state), waiting = cases.length;
  const inPhone = !terminal && (activeView === "telefon" || PHONE_APPS.includes(activeView)), page = `<section class="workspace" data-screen="${terminal ? "son" : activeView}">${workspace}</section>`;
  // The device scrolls by itself on wide screens: a purchase must not throw the reader back to the top.
  const scrolled = drawnView === activeView ? app.querySelector?.(".tel-govde .tc-page-regions")?.scrollTop || 0 : 0;
  drawnView = activeView;
  app.innerHTML = `
    <main class="game-frame" data-ekran="${terminal ? "son" : activeView}" data-donem="${home}" style="--duvar:${duvarRengi(home)}">
      ${terminal || activeView === "dashboard" ? "" : `<div class="fon" aria-hidden="true" style="--fon:url('${fonYolu(state, activeView)}')"></div>`}
      <nav class="side-nav" aria-label="Oyun bölümleri">${renderNavigation(terminal ? "" : activeView, { ended: terminal, language, badges: { telefon: waiting, inbox: waiting }, slot: getActiveSlot(localStorage), saveStatus: escapeText(saveStatus) })}</nav>
      <header class="game-topbar">
        ${terminal ? "" : `<button type="button" class="geri" data-view="${parentOf(activeView)}" aria-label="${escapeText(parentOf(activeView) === "telefon" ? bankText(language, "Telefona dön", "Back to the phone", "Wróć do telefonu") : parentOf(activeView) === "saat" ? bankText(language, "Saate dön", "Back to the watch", "Wróć do zegarka") : bankText(language, "Eve dön", "Back home", "Wróć do domu"))}">${ikon("geri")}</button>`}
        ${kimlik(state, activeView === "character", terminal)}
        ${renderLifeStatus(state, { worth: netWorth(state), remaining: Math.max(0, getWeeklyActivityLimit(state) - state.weekly.used), money, language })}
        <div class="top-meta"><span data-meta="calendar">${escapeText(gameDateLabel(state))} · H${state.time.weekOfMonth}</span><span data-meta="location">${oturulanBina(state) < 0 || terminal ? "" : `${escapeText(binaAdi(oturulanBina(state)))}, `}${escapeText(currentDistrict(state) ? `${CITIES[currentDistrict(state).city]} / ${currentDistrict(state).name}` : state.player.city)}</span></div>
      </header>
      <div class="game-body${inPhone ? " telefonlu" : ""}">${inPhone ? telefonGovdesi(state, activeView, page) + phoneSide() : page}</div>
      ${terminal ? "" : renderAreaBar(activeView, language, { finance: state.finances.arrears > 0, telefon: cases.some((row) => row.rank <= 1) }, telefonSimgesi(state))}
      ${openPaper === "gecen" && lastWeek ? arkaYuz(lastWeek, { text: escapeText, money }) : ""}
      ${renderEvent()}
      ${helpOpen ? renderHelpModal() : ""}
      <footer class="game-footer">© 2026 TarikLab. Tüm hakları saklıdır.<br>Oyun tasarımı ve özgün içerik: Tarık Halil Ayaz.</footer>
    </main>`;
  jobOutcomeFresh = false;
  jobOutcomeEmphasis = false;
  bindBankAccounts(document, { getState: () => state, onResult: (result) => {
    const focusId = document.activeElement?.id;
    notice = bankActionMessage(result, document.documentElement?.lang || "tr");
    if (result.ok) { clearScreenDrafts(activeView); persist(); }
    render();
    (document.getElementById(focusId) || document.querySelector(".bank-open button"))?.focus?.({ preventScroll: true });
  } });
  bindBodyVisual(document, region => {
    selectedBodyRegion = region;
    render();
    document.querySelector(`#body-region-${region}`)?.focus?.({ preventScroll: true });
  });
  bindJobStartOutcome(app, () => { jobOutcomeEmphasis = false; jobOutcomeSettled = true; }, outcomeText);
  applyLangPhrases();
  if (!terminal) {
    arrangeLifeDesk(activeView, confirmText);
    listeAra(activeView, app);
    applyLangPhrases();
  }
  if (scrolled) { const regions = app.querySelector(".tel-govde .tc-page-regions"); if (regions) regions.scrollTop = scrolled; }
  const heading = app.querySelector?.(".workspace-head h1");
  if (heading) heading.textContent = screenTitle(activeView, language);
  bindLifeShell(app, activeView, language, localStorage);
  bindScreenDrafts(app, activeView);
  document.querySelector("#nav-more")?.addEventListener("click", () => toggleMenu());
  document.querySelectorAll("[data-language]").forEach((button) => button.addEventListener("click", () => {
    window.tlabI18n?.setLang?.(button.dataset.language);
    document.querySelector(`[data-language="${button.dataset.language}"]`)?.focus?.({ preventScroll: true });
  }));
  if (terminal) sonBagla(app, state);
  else if (state.events.active && !weekRunning) { olayBagla(app, state, state.events.active.eventId); }
  else evBagla(app, state, { git: navigateScreen });

  saatBagla(app);
  document.querySelectorAll("[data-saat-yuz]").forEach((button) => button.addEventListener("click", () => {
    const again = button.classList?.contains("s-satir") ? `.s-satir[data-saat-yuz="${button.dataset.saatYuz}"]` : ".saat-dugme";
    watchFace = button.dataset.saatYuz; render();
    document.querySelector(again)?.focus?.({ preventScroll: true });
  }));
  document.querySelectorAll("[data-load-slot]").forEach(button => button.addEventListener("click", () => {
    persist(); const loaded = loadSlot(localStorage, Number(button.dataset.loadSlot));
    if (!loaded.ok) { notice = loaded.message; render(); return; }
    state = tamSayi(kardesiAyir(loaded.state)); selectedDistrictId = null; weekStartSnapshot = null; lastWeek = null; openPaper = ""; clearScreenDrafts(); navigateScreen("dashboard");
  }));
  document.querySelectorAll("[data-open-main]").forEach(button => button.addEventListener("click", () => document.querySelector("#main-menu")?.click()));
  document.querySelectorAll("[data-open-help]").forEach(button => button.addEventListener("click", () => document.querySelector("#help-open")?.click()));
  // A mark of its own: the frame of the room carries data-sahne, outlives every redraw and collected one more listener
  // each time, so that a tap on the room drew the page again as often as one had played.
  document.querySelectorAll("[data-sahne-secimi]").forEach((button) => button.addEventListener("click", () => {
    sahneTercihiYaz(button.dataset.sahneSecimi);
    sahneYenile();
    render();
  }));
  document.querySelectorAll("[data-settings-language]").forEach(button => button.addEventListener("click", () => window.tlabI18n?.setLang?.(button.dataset.settingsLanguage)));
  document.querySelectorAll("[data-scenario-choice]").forEach((button) => button.addEventListener("click", () => {
    const result = presentDecision(() => resolveScenarioChoice(state, button.dataset.scenarioChoice));
    notice = result.message;
    persist();
    render();
  }));

  document.querySelectorAll("[data-successor]").forEach(button => button.addEventListener("click", () => {
    if (!window.confirm(confirmText("Bu çocukla yeni kuşağa geçmek istiyor musun?", "Move on to this child's new generation?"))) return;
    const result = continueGeneration(state, button.dataset.successor);
    notice = result.message || result.reason;
    if (result.ok) { clearScreenDrafts(); activeView = "dashboard"; weekStartSnapshot = null; lastWeek = null; openPaper = ""; }
    persist();
    render();
  }));
  document.querySelectorAll("[data-daramcik]").forEach((button) => button.addEventListener("click", () => {
    const lang = window.tlabI18n?.getLang?.() || "tr";
    // Paketin metni önce kendi başına, TC SIM'in eklediği cüzdan satırı sonra çevrilir.
    const result = presentDecision(() => {
      const outcome = daramcikAct(state, button.dataset.daramcik);
      return { ...outcome, message: outcome.message && localizeDaramcik(outcome.message, lang), reason: outcome.reason && localizeDaramcik(outcome.reason, lang) };
    });
    notice = localizeDaramcik(result.message || result.reason || "", lang);
    persist();
    render();
  }));
  document.querySelectorAll("[data-wealth-action]").forEach((button) => button.addEventListener("click", () => {
    const action = button.dataset.wealthAction, id = button.dataset.wealthValue;
    const result = presentDecision(() => { const done = applyWealthAction(state, action, id); return done.ok && ["spend", "durable"].includes(action) ? { ...done, message: alisverisSozu(done, action, id) } : done; });
    notice = result.message || result.reason;
    persist();
    render();
  }));
  document.querySelectorAll("[data-alacak]").forEach((button) => button.addEventListener("click", () => {
    const person = getPerson(state, button.dataset.alacak), collected = button.dataset.iste === "1";
    presentDecision(() => resolvePersonalDebt(state, button.dataset.alacak, { collected }));
    notice = collected ? soz(`${person.name} borcunu ödedi. Biraz bozuldu.`, `${person.name} paid you back. It stung a little.`, `${person.name} oddał(a) dług. Trochę to zabolało.`) : soz(`${person.name} için borcu sildin. Bunu unutmayacak.`, `You let ${person.name} off the debt. That will be remembered.`, `Darowujesz dług. ${person.name} to zapamięta.`);
    persist(); render();
  }));
  document.querySelectorAll("[data-credit]").forEach((button) => button.addEventListener("click", () => { const result = presentDecision(() => takeCredit(state, button.dataset.credit)); notice = result.message || result.reason; persist(); render(); }));
  document.querySelector("[data-repay-credit]")?.addEventListener("click", () => { const result = presentDecision(() => repayCredit(state)); notice = result.message || result.reason; persist(); render(); });
  document.querySelectorAll('[data-business-manage]').forEach(button=>button.addEventListener('click',()=>{const result=presentDecision(() => manageBusiness(state,button.dataset.businessManage));notice=result.message||result.reason;persist();render();}));
  document.querySelectorAll('[data-exchange]').forEach(button=>button.addEventListener('click',()=>{const result=presentDecision(() => tradeExchange(state,button.dataset.exchange,button.dataset.side,Number(button.dataset.quantity)));notice=result.message||result.reason;persist();render();}));
  document.querySelectorAll("[data-business]").forEach((button) => button.addEventListener("click", () => { const result = presentDecision(() => startBusiness(state, button.dataset.business)); notice = result.message || result.reason; persist(); render(); }));
  document.querySelector("[data-close-business]")?.addEventListener("click", () => { const result = presentDecision(() => closeBusiness(state)); notice = result.message || result.reason; persist(); render(); });
  document.querySelectorAll("[data-decision]").forEach((button) =>
    button.addEventListener("click", () => {
      const id = button.dataset.decision;
      const result = presentDecision(() => { const done = applyDecision(state, id); return done.ok && / uygulandı\.$/u.test(done.message) ? { ...done, message: yapildi(id) || done.message } : done; });
      notice = result.reason || result.message;
      persist();
      render();
      if (result.ok && !state.events.active) sahne.oyna(kararKarti(id).sahne);
    }),
  );
  document.querySelectorAll("[data-market-shelf]").forEach((button) =>
    button.addEventListener("click", () => {
      marketShelf = button.dataset.marketShelf || "gunluk";
      notice = "";
      render();
    }),
  );
  document.querySelectorAll("[data-view]").forEach((button) =>
    button.addEventListener("click", () => {
      const target = getNavigationTarget(button.dataset.view);
      if (!target) return;
      navigateScreen(target);
    }),
  );
  document.querySelectorAll("[data-person]").forEach((button) =>
    button.addEventListener("click", () => {
      selectedPersonId = button.dataset.person;
      notice = "";
      personSheet = true;
      render();
    }),
  );
  document.querySelector("#kisi-kapat")?.addEventListener("click", () => {
    personSheet = false;
    render();
    document.querySelector(`[data-person="${selectedPersonId}"]`)?.focus?.({ preventScroll: true });
  });
  document.querySelectorAll("[data-open-person]").forEach((button) =>
    button.addEventListener("click", () => {
      selectedPersonId = button.dataset.openPerson;
      personSheet = true;
      navigateScreen("people");
    }),
  );
  document.querySelector("#yearly-plan-form")?.addEventListener("submit", (event) => {
    event.preventDefault();
    const selected = [...event.currentTarget.querySelectorAll("input[name=priority]:checked")].map(
      (input) => input.value,
    );
    setYearlyPriorities(state, selected);
    notice = selected.length
      ? "Yıllık önceliklerin kaydedildi."
      : "Yıllık önceliklerin temizlendi.";
    persist();
    render();
  });
  document.querySelectorAll("[data-social-action]").forEach((button) =>
    button.addEventListener("click", () => {
      const result = presentDecision(() => applySocialAction(state, button.dataset.personId, button.dataset.socialAction));
      notice = result.reason || result.message;
      persist();
      render();
    }),
  );
  document.querySelectorAll("[data-household-conversation]").forEach(button => button.addEventListener("click", () => {
    const result = requestHouseholdConversation(state, button.dataset.householdConversation);
    notice = result.message;
    persist(); render();
  }));
  document.querySelectorAll("[data-intimacy-choice]").forEach((button) =>
    button.addEventListener("click", () => {
      const result = presentDecision(() => chooseIntimacy(state, button.dataset.intimacyChoice));
      notice = result.reason || result.message;
      persist();
      render();
    }),
  );
  document.querySelectorAll("[data-job-offer]").forEach((button) =>
    button.addEventListener("click", () => {
      const result = presentDecision(() => acceptJobOffer(state, button.dataset.jobOffer));
      notice = result.reason || result.message;
      persist();
      render();
    }),
  );
  document.querySelectorAll("[data-enroll]").forEach((button) =>
    button.addEventListener("click", () => {
      const result = presentDecision(() => enrollEducation(state, button.dataset.enroll, button.dataset.intensity));
      notice = result.reason || result.message;
      persist();
      render();
    }),
  );
  document.querySelector("#stop-education")?.addEventListener("click", () => {
    if (!window.confirm(confirmText("Eğitimi bırakırsan biriken ilerleme silinir. Devam edilsin mi?", "Quitting the program erases your accumulated progress. Continue?"))) return;
    const result = presentDecision(() => stopEducation(state));
    notice = result.reason || result.message;
    persist();
    render();
  });
  document.querySelector("#quit-job")?.addEventListener("click", () => {
    const result = presentDecision(() => quitJob(state));
    notice = result.reason || result.message;
    persist();
    render();
  });
  document.querySelectorAll('[data-location-city]').forEach(b=>b.addEventListener('click',()=>{selectedDistrictId=PLAYABLE_REGIONS.find(d=>d.city===b.dataset.locationCity).id;render();document.querySelector(`[data-location-city="${b.dataset.locationCity}"]`)?.focus({preventScroll:true});}));
  document.querySelectorAll('[data-location-select]').forEach(b=>b.addEventListener('click',()=>{selectedDistrictId=b.dataset.locationSelect;render();document.querySelector(`[data-location-select="${selectedDistrictId}"]`)?.focus({preventScroll:true});}));
  document.querySelectorAll('[data-location-move]').forEach(b=>b.addEventListener('click',()=>{const r=presentDecision(() => moveLocation(state,b.dataset.locationMove,b.dataset.locationHome));notice=r.reason||r.message;persist();render();}));
  document.querySelector('#return-family-area')?.addEventListener('click',()=>{const r=presentDecision(() => returnToFamilyArea(state));notice=r.reason||r.message;persist();render();});
  document.querySelectorAll("[data-move-home]").forEach((button) =>
    button.addEventListener("click", () => {
      const result = presentDecision(() => moveHome(state, button.dataset.moveHome));
      notice = result.reason || result.message;
      persist();
      render();
    }),
  );
  document.querySelectorAll("[data-semt-action]").forEach((button) => button.addEventListener("click", () => {
    const action = button.dataset.semtAction;
    const value = button.dataset.semtValue;
    const [quarterId, unitOrShop] = value.split(":");
    const run = () => {
      if (action === "buy") return buyHolding(state, quarterId, unitOrShop);
      if (action === "rent") return rentToLive(state, quarterId, unitOrShop);
      if (action === "move") return moveIntoHolding(state, value);
      if (action === "sell") return sellHolding(state, value);
      if (action === "empty") return leaveHoldingEmpty(state, value);
      if (action === "let") return letHolding(state, value);
      if (action === "reno") return renovateHolding(state, value);
      if (action === "open") return openShop(state, quarterId, unitOrShop);
      if (action === "tend") return tendShop(state, value === "shop" ? undefined : value);
      if (action === "manage") return manageRentals(state);
      if (action === "close") return closeShop(state, value === "shop" ? undefined : value);
      if (action === "sell-shop") return sellShop(state, value === "shop" ? undefined : value);
      if (action === "kalfa") return hireKalfa(state, value === "shop" ? undefined : value);
      if (action === "kalfa-off") return fireKalfa(state, value === "shop" ? undefined : value);
      return { ok: false, reason: "Semt işlemi tanınmadı." };
    };
    const result = presentDecision(run);
    notice = result.reason || result.message;
    persist();
    render();
  }));
  document.querySelectorAll("[data-event-choice]").forEach((button) =>
    button.addEventListener("click", () => {
      const before = snapshotJobStart(state), page = document.querySelector(".event-backdrop");
      const result = presentDecision(() => resolveEvent(state, button.dataset.eventChoice));
      notice = result.message;
      jobStartOutcome = buildJobStartOutcome(before, state, result, button.dataset.eventChoice);
      jobOutcomeNotice = notice;
      jobOutcomeFresh = Boolean(jobStartOutcome);
      jobOutcomeEmphasis = jobOutcomeFresh;
      jobOutcomeSettled = false;
      persist();
      render();
      if (!state.events.active) olayKapanir(page, app);
    }),
  );
  document.querySelector("#advance-week")?.addEventListener("click", () => {
    const leaf = document.querySelector("#advance-week");
    endWeek();
    persist();
    passWeek(leaf, 1.5);
  });
  document.querySelector("#rutin-uygula")?.addEventListener("click", () => {
    const done = rutinUygula(state, rutinOku(getActiveSlot(localStorage)));
    notice = done.length ? `${done.length} iş geçen haftaki gibi yapıldı.` : "Geçen haftanın düzeni bu hafta uygulanamadı.";
    persist();
    render();
    if (done.length && !state.events.active) sahne.oyna(kararKarti(done.at(-1)).sahne);
  });
  document.querySelector("#ay-ilerle")?.addEventListener("click", () => {
    const leaf = document.querySelector("#advance-week"), plan = rutinOku(getActiveSlot(localStorage));
    const total = [], first = weekStartSnapshot || snapshotWeekState(state), from = state.time.absoluteWeek, known = new Set(sureliKararlar(state));
    for (let turn = 0; turn < 4; turn += 1) {
      if (turn || !state.weekly.used) rutinUygula(state, plan);
      if (dur(state) === "olay" || dur(state) === "donem") break;
      endWeek({ keepRoutine: true });
      total.push(...(lastWeek?.notes || []));
      // A chance that closes again by itself is never passed over: the month stops where it opens.
      if (dur(state) || sureliKararlar(state).some((id) => !known.has(id))) break;
    }
    if (lastWeek) {
      const changes = summarizeWeek(first, state);
      lastWeek = { ...lastWeek, changes, sayi: Math.max(1, state.time.absoluteWeek - from), notes: total, lines: [...new Set([...total, ...changes.map(describeWeeklyChange)])].filter(Boolean).slice(0, 12) };
    }
    persist();
    passWeek(leaf, 2.2);
  });
  document.querySelector("#gecen-hafta-ac")?.addEventListener("click", () => { openPaper = "gecen"; render(); });
  document.querySelector("#kagit-kapat")?.addEventListener("click", () => { openPaper = ""; render(); });
  document.querySelector("[data-kagit-kapat]")?.addEventListener?.("click", (event) => { if (event.target === event.currentTarget) { openPaper = ""; render(); } });
  document.querySelector("#help-open")?.addEventListener("click", () => {
    helpOpen = true;
    render();
  });
  document.querySelector("#help-close")?.addEventListener("click", () => {
    helpOpen = false;
    render();
  });
  document.querySelector("#save-game").addEventListener("click", () => {
    persist("Elle kaydedildi.");
    render();
  });
  document.querySelector("#new-game").addEventListener("click", () => {
    if (!window.confirm(confirmText("Mevcut hayatı silip yeni oyuna dönmek istiyor musun?", "Delete the current life and start a new game?"))) return;
    if (!clearSaves(localStorage)) {
      saveStatus = "Eski kayıt silinemedi; mevcut yaşam açık tutuldu.";
      render();
      return;
    }
    state = null;
    clearScreenDrafts();
    notice = "";
    saveStatus = "";
    weekStartSnapshot = null;
    lastWeek = null; openPaper = "";
    render();
  });
  // The root screen, reached without discarding anything: the life is saved
  // first so returning to it is never a way to lose the run.
  document.querySelector("#main-menu")?.addEventListener("click", () => {
    persist();
    state = null;
    notice = "";
    weekStartSnapshot = null;
    lastWeek = null; openPaper = "";
    render();
  });
}

// Keep title/setup language controls outside the rebuilt app, in both portal
// and standalone play. The in-game shell owns its matching language switch.
window.tlabI18n?.applyHtmlLang?.();
const languageHost = document.querySelector("#tc-sim-language");
if (languageHost) {
  languageHost.hidden = false;
  window.tlabI18n?.mountLangToggle?.(languageHost);
}

// Language changes are presentation-only: rebuild canonical templates without
// loading/saving again, advancing time, or losing an unfinished setup form.
window.tlabI18n?.onLang?.(() => {
  if (state) {
    render();
    return;
  }
  if (!startLoadResult) return;
  const pick = (field) => field.type === "radio";
  const fields = [...document.querySelectorAll("#new-game-form [name]")].filter((field) => !pick(field) || field.checked)
    .map(field => [field.name, field.value]);
  const focusedName = document.activeElement?.name, fold = document.querySelector("#new-game-form details")?.open;
  startScreen(startLoadResult);
  for (const field of document.querySelectorAll("#new-game-form [name]")) {
    const saved = fields.find(([name]) => name === field.name);
    if (saved && pick(field)) field.checked = field.value === saved[1];
    else if (saved) field.value = saved[1];
    if (field.name === focusedName && (!pick(field) || field.checked)) field.focus();
  }
  const details = document.querySelector("#new-game-form details");
  if (details && fold) details.open = true;
  document.querySelector("#new-game-form")?.dispatchEvent?.(new Event("input", { bubbles: true }));
});

window.addEventListener?.("keydown", (event) => {
  if (event.key === "Escape" && (helpOpen || openPaper || personSheet)) {
    const back = personSheet ? selectedPersonId : "";
    personSheet = false;
    helpOpen = false;
    openPaper = "";
    render();
    if (back) document.querySelector(`[data-person="${back}"]`)?.focus?.({ preventScroll: true });
  }
});

const restoreScreenRoute = () => { if (state) navigateScreen(requestedScreen() || "dashboard", false); };
window.addEventListener?.("popstate", restoreScreenRoute);
window.addEventListener?.("hashchange", restoreScreenRoute);
const hostWindow = routeWindow();
if (hostWindow !== window) {
  hostWindow.addEventListener("popstate", restoreScreenRoute);
  hostWindow.addEventListener("hashchange", restoreScreenRoute);
  window.addEventListener("pagehide", () => {
    hostWindow.removeEventListener("popstate", restoreScreenRoute);
    hostWindow.removeEventListener("hashchange", restoreScreenRoute);
  }, {once:true});
}
render();

function exchangeRateLabel(value) {
 const year=economyYear(state), nominal=value*(year<2005?1e6:1);
 return paraDili(new Intl.NumberFormat('tr-TR',{maximumFractionDigits:year<2005?2:6}).format(nominal)+' '+(year<2005?'TL (eski)':year<2009?'YTL':'TL'));
}
function renderExchange() {
 const positions=exchangePortfolio(state);
 return kat(soz("Döviz ve altın", "Currency and gold", "Waluty i złoto"), `<p class="context-note">Alırken büro satış fiyatını, satarken büro alış fiyatını kullanırsın. İşlem ücreti toplam tutara dahildir; fiyat değişince varlıklarının değeri de değişir.</p><details><summary>Kur, altın ve işlem fiyatı nasıl hesaplanır?</summary><p class="context-note">Gösterge kur işlem fiyatı değildir. Son kaynaklı kur taşınır; büro makası ve %0,2 ücret oyun varsayımıdır. Altın: önceki tamamlanmış ayın ons ortalaması × USD kuru × saf gram / 31,1034768. Kaynak ufkundan sonrası açıkça kurgu senaryodur.</p></details><div class="wealth-grid">${Object.entries(EXCHANGE_ASSETS).filter(([id,a])=>id!=='DEM'||state.time.date<'2002-01-01'||positions.some(p=>p.id===id)).map(([id,a])=>{
 const q=exchangeQuote(state,id),p=positions.find(p=>p.id===id);
 if(!q)return `<article class="wealth-card"><strong>${escapeText(a.label)}</strong><small>Bu tarihte doğrulanmış fiyat bulunmuyor; işlem kapalı.</small></article>`;
 const button=side=>{const check=exchangeAvailability(state,id,side,a.step);return `<button class="button button-quiet" data-exchange="${id}" data-side="${side}" data-quantity="${a.step}" ${check.ok?'':'disabled'} title="${escapeText(check.reason||'')}">${a.step} ${side==='buy'?'al':'sat'}</button>`;};
 return `<article class="wealth-card"><strong>${escapeText(a.label)}</strong><small>${q.future?'KURGU SENARYO · ':''}Kaynak: ${q.sourceDate}${q.goldMonth?' · Altın ayı '+q.goldMonth:''}</small><p>1 birim gösterge: ${exchangeRateLabel(q.reference)}<br>Büro alış: ${exchangeRateLabel(q.bid*q.unit)} · satış: ${exchangeRateLabel(q.ask*q.unit)}</p><small>TL bakiyenin alış karşılığı: ${Math.max(0,state.finances.balance/(q.ask*(1+q.fee))).toLocaleString('tr-TR',{maximumFractionDigits:2})}</small><p>Miktar ${p?.quantity||0} · Maliyet ${money(p?.basis||0)}<br>Net değer ${money(p?.value||0)} · Kâr/zarar ${money(p?.profit||0)}</p>${!q.available?`<small>${escapeText(q.reason)}</small>`:''}<div class="wealth-actions">${button('buy')}${button('sell')}</div></article>`;
 }).join('')}</div><details><summary>Son işlemler ve fiyat yöntemi</summary><p>TCMB gösterge ve efektif kur bültenleri; Dünya Bankası Pink Sheet altın; Darphane ziynet saf gramları. Kaynaklar çeyreklik örneklenmiştir, günlük seri değildir. 2002 sonrası eski mark satışı 1 EUR = 1,95583 DEM sabit paritesiyle hesaplanır. Tarihsel popülerlik istatistiği iddiası yok; ana dövizlerde daha dar oyun makası uygulanır.</p>${(state.wealth.exchange?.history||[]).slice(-12).reverse().map(r=>`<p>${escapeText(r.date)} · ${escapeText(r.id)} · ${r.quantity} ${r.side==='buy'?'alış':r.side==='gift'?'hediye':'satış'} · ${money(r.cash)} · Satıştan doğan kâr/zarar ${money(r.realized)}</p>`).join('')}</details>`, { simge: "altin", cls: "bank-panel", sayi: money(positions.reduce((sum, p) => sum + (p.value || 0), 0)) });
}
function renderBusinessManagement(){
 const b=state.flags.business,r=b.lastResult;
 return `${r?`<p>Ciro ${money(r.revenue)} · Tedarik ${money(r.supply||0)} · Ücret ${money(r.wages||0)} · Kira ${money(r.rent||0)} · Operasyon ${money(r.operations||0)} · Faiz ${money(r.interest||0)} · Vergi ${money(r.tax||0)} · Anapara ${money(r.principal||0)} · Net ${money(r.net)}</p>`:''}<p class="context-note">Gider oranları ve kriz etkileri simülasyondur; tarihsel şirket bilançosu veya vergi tarifesi değildir. Altı ardışık zarar ayı ve nakit açığı iflasa yol açabilir.</p><div class="wealth-actions">${[['expand',`Kapasiteyi büyüt · ${money(BUSINESS_TYPES[b.id].startup*2**(b.level-1))}`],['hire',`Çalışan al · ${money(9000)} giriş + aylık ücret`],['shrink','Küçül'],['loan','İşletme kredisi'],['restructure','Borcu yapılandır (+%8)']].map(([id,label])=>`<button class="button button-quiet" data-business-manage="${id}" ${state.events.active || state.weekly.used + businessTimeCost(id) > getWeeklyActivityLimit(state) || state.weekly.selectedIds.includes(`business:${id}`) ? "disabled" : ""}>${label} · ${businessTimeCost(id)} zaman</button>`).join('')}</div>`;
}
