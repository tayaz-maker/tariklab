import { bindScreenDrafts, clearScreenDrafts } from "./screen-drafts.js?v=10";
import { renderFiscalSocialSummary } from "./social-insurance.js?v=10";
import { MORTGAGE_TERMS, amortizedPayment, isAmortizingMortgage, debtBalance, mortgageDue, mortgageStatus, mortgageText } from "./mortgage.js?v=10";
import { bankText, renderBankHistory } from "./banks-presentation.js?v=10";
import { bankRecordText } from "./bank-record.js?v=10";
import { renderBankAccounts, bindBankAccounts, bankActionMessage } from "./bank-ui.js?v=10";

import { captureMonthlyWealth, renderMonthlyCashCard } from "./monthly-cash.js?v=10";
import {gameplayText,inboxCases,recentNotices,snapshotDecision,decisionFeedback} from './gameplay-language.js?v=10';
import {DISTRICTS,PLAYABLE_REGIONS,CITIES,currentDistrict,districtProfile,locationCosts,locationJobDelay,locationMoveQuote,getDistrict,locationRiskCopy,socialTravel} from './locations.js?v=10';
import {moveLocation,locationMoveAvailability,returnToFamilyArea} from './life.js?v=10';
import {renderRegionMap} from './region-map.js?v=10';
import { renderSemtEmlak, buyHolding, rentToLive, moveIntoHolding, sellHolding, leaveHoldingEmpty, letHolding, renovateHolding, openShop, tendShop, manageRentals, closeShop, sellShop, hireKalfa, fireKalfa } from "./quarters.js?v=10";
import { weddingQuote, weddingRecord, weddingPeriod, householdChoiceCost } from "./wedding-planning.js?v=10";
import { renderBodyVisual, bindBodyVisual } from "./body-visual.js?v=10";
import { EXCHANGE_ASSETS, exchangeQuote, exchangePortfolio, exchangeAvailability, tradeExchange } from './exchange.js?v=10';
import { gameDateLabel } from "./game-date.js?v=10";
import { snapshotJobStart, buildJobStartOutcome } from "./job-start-outcome.js?v=10";
import { renderJobStartOutcome, bindJobStartOutcome, jobOutcomeText } from "./job-start-outcome-ui.js?v=10";
import { bindLifeShell, restoreLastView, resetLifeShell } from "./ui-shell.js?v=10";
import { renderLifeStatus } from "./status-panel.js?v=10";
import { arrangeLifeDesk } from "./desk.js?v=10";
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
import { clearSaves, loadGame, saveGame, listSlots, loadSlot, setActiveSlot, getActiveSlot } from "./save.js?v=10";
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
  getMonthlyHousingBreakdown,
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
import { NAVIGATION_ITEMS, getNavigationTarget, screenTitle, screenFromLocation } from "./navigation.js?v=10";
import { daramcikAct, localize as localizeDaramcik, processDaramcikWeek, renderDaramcikShelf } from "./daramcik-tc.js?v=10";
import {
  RELATIONSHIP_STAGES,
  SOCIAL_ROLE_LABELS,
  applySocialAction,
  getAvailableSocialActions,
  getOpenSocialCase,
  getPerson,
  getPersonalDebt,
  getRelationship,
  getRelationshipStage,
} from "./social.js?v=10";
import { getRelationshipContext } from "./depth2-systems.js?v=10";
import { getReputationContext, getSocialDistanceContext } from "./depth3-systems.js?v=10";
import { renderHelpModal } from "./help.js?v=10";
import { LIFE_ARC_LABELS, LIFE_DEPTH_EVENTS, economyCausality, refreshLifeArcs } from "./life-depth.js?v=10";
import { DOMAIN_LABEL, STREAK_PAYOFF, decisionTags, weekPlan } from "./decision-network.js?v=10";
import { actorVoiceLine } from "./life-content.js?v=10";
import { chooseEightiesStartYear, HISTORICAL_STARTS, HISTORICAL_END_DATE, resolveScenarioChoice } from "./historical-scenarios.js?v=10";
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
// Ephemeral presentation state; never added to game state or saves.
let selectedBodyRegion = "chest";
let selectedDistrictId = null;
let selectedPersonId = "mehmet";
// Haftanın başındaki durum. Yalnız bu oturumda, bellekte tutulur; save'e yazılmaz.
let weekStartSnapshot = null;
let lastWeekFeedback = "";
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

const money = (value) => formatPeriodMoney(value, economyYear(state), state?.time?.date);
function periodText(value) {
  const raw = String(value);
  if (!state) return raw;
  return raw.replace(/₺\s?(-?[\d.,]+)/g, (original, digits) => {
    const amount = Number(digits.replace(/\./g, "").replace(",", "."));
    return Number.isFinite(amount) ? formatPeriodMoney(amount, economyYear(state), state.time.date) : original;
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
    return `${person ? person.name : "Bir arkadaşa"} verilen borç`;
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
  const introMarkup = `
        <p class="eyebrow">TARIKLAB · HAYAT SİMÜLASYONU</p>
        <h1 id="start-title">TC SIM</h1>
        <p class="tagline">18 yaşında, İstanbul'da aile evinde başlayan küçük bir hayat.</p>
        <p>Bir haftada 7–8 zaman bloğun var: iş, eğitim, aşk, aile, para ve biraz da kendine ayırdığın vakit. Her şeye yetişmek zorunda değilsin; hayat yaptığın küçük tercihlerin toplamı.</p>
        <div class="slot-row" role="group" aria-label="Kayıt yerleri">${slots
          .map(
            (item) =>
              `<button class="button button-quiet slot-btn ${item.slot === active ? "is-current" : ""}" data-slot="${item.slot}">Slot ${item.slot}${item.empty ? " · boş" : ` · ${escapeText(item.name || "kayıt")}`}</button>`,
          )
          .join("")}</div>
        ${loadResult.ok ? `<div class="continue-box"><strong>${escapeText(loadResult.state.player.name)} · ${escapeText(gameDateLabel(loadResult.state))}</strong><button class="button button-primary" id="continue-game">Slot ${active} devam</button></div>` : `<p class="result">${escapeText(loadResult.message)}</p>`}
        <button class="button button-primary" type="button" id="show-creation-form">Hayatını Başlat</button>`;
  const formMarkup = `
        <p class="eyebrow">TC SIM</p>
        <h1 id="start-title">Hayatını kur</h1>
        <p>Bu seçimler başlangıç noktan olur; hayat oynadıkça kendi yolunu bulur.</p>
        <form id="new-game-form" class="form-grid">
          <label>İsim<input name="name" maxlength="40" value="Deniz" required /></label>
          <label>Kimlik<select name="gender"><option value="unspecified">Belirtmek istemiyorum</option><option value="woman">Kadın</option><option value="man">Erkek</option></select></label>
          <label>Başlangıç profili<select name="profile"><option value="balanced">Dengeli</option><option value="ambitious">Hırslı</option><option value="social">Sosyal</option></select></label>
          <label>Aile ortamı<select name="familyBackground">${Object.entries(
            BACKGROUND_OPTIONS.family,
          )
            .map(([id, label]) => `<option value="${id}">${escapeText(label)}</option>`)
            .join("")}</select></label>
          <label>Maddi başlangıç<select name="economicBackground">${Object.entries(
            BACKGROUND_OPTIONS.economic,
          )
            .map(([id, label]) => `<option value="${id}">${escapeText(label)}</option>`)
            .join("")}</select></label>
          <label>Eğitim geçmişi<select name="educationBackground">${Object.entries(
            BACKGROUND_OPTIONS.education,
          )
            .map(([id, label]) => `<option value="${id}">${escapeText(label)}</option>`)
            .join("")}</select></label>
          <label>Sosyal çevre<select name="socialBackground">${Object.entries(
            BACKGROUND_OPTIONS.social,
          )
            .map(([id, label]) => `<option value="${id}">${escapeText(label)}</option>`)
            .join("")}</select></label>
          <label>Aile yapısı<select name="familyType">${Object.entries(
            BACKGROUND_OPTIONS.familyType,
          )
            .map(([id, label]) => `<option value="${id}">${escapeText(label)}</option>`)
            .join("")}</select></label>
          <label>Askerlik durumu<select name="militaryApplicable"><option value="false">Bu yaşamda yükümlülük yok</option><option value="true">Yükümlülük var</option></select></label>
          <label>Başlangıç<select name="eraId">${HISTORICAL_STARTS.filter(start => start.playable).map(start => `<option value="${start.id}">${escapeText(start.title)} · ${start.endDate ? "1 Ocak 2030'a kadar" : "serbest yaşam"}</option>`).join("")}</select></label>
          <label id="scenario-seed-wrap">Tekrar üretim seed'i<input name="scenarioSeed" type="number" min="1" max="4294967295" value="${freshScenarioSeed()}" inputmode="numeric" /></label><p class="context-note" id="scenario-preview">Başlangıç dönemini seç.</p>
        <div class="row">
          <button class="button button-quiet" type="button" id="back-to-intro">← Geri</button>
          <button class="button button-primary" type="submit">Bu slota yeni hayat</button>
        </div>
        </form>`;
  app.innerHTML = `
    <main class="start-wrap">
      <a class="start-exit" href="/">← Oyunlar</a>
      <section class="start-card" aria-labelledby="start-title">
        ${showCreationForm ? formMarkup : introMarkup}
      </section>
    </main>`;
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
    state = loadResult.state;
    activeView = requestedScreen() || restoreLastView(localStorage, getNavigationTarget);
    notice = loadResult.message;
    saveStatus = loadResult.source === "backup" ? "Yedekten devam ediliyor." : "Kayıt hazır.";
    weekStartSnapshot = null;
    lastWeekFeedback = "";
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
  const eraSelect = document.querySelector('#new-game-form [name="eraId"]');
  const seedInput = document.querySelector('#new-game-form [name="scenarioSeed"]');
  const preview = document.querySelector("#scenario-preview");
  const seedLabel = document.querySelector("#scenario-seed-wrap");
  const updateScenarioPreview = () => {
    if (!preview) return;
    const era = eraSelect?.value;
    const seed = Number(seedInput?.value || 1);
    const language = window.tlabI18n?.getLang?.() || "tr";
    if (seedLabel) seedLabel.hidden = era !== "1980s";
    const year = chooseEightiesStartYear(seed);
    preview.textContent = era === "1980s"
      ? language === "en" ? `Seeded start: ${year}. Period decisions continue through 1 January 2030; years after 2025 are fictional.`
        : language === "pl" ? `Start z seedem: ${year}. Decyzje trwają do 1 stycznia 2030; lata po 2025 są fikcyjne.`
          : `Bu seed ile başlangıç: ${year}. Dönem kararları 1 Ocak 2030'a kadar sürer; 2025 sonrası kurgudur.`
      : era === "2017-04-18"
        ? language === "en" ? "18 April 2017: age 18, born 18 April 1999. Through 1 January 2030."
          : language === "pl" ? "18 kwietnia 2017: 18 lat, data urodzenia 18 kwietnia 1999. Do 1 stycznia 2030."
            : "18 Nisan 2017: 18 yaşındasın; doğum tarihin 18 Nisan 1999. Hedef: 1 Ocak 2030."
      : era === "1999-04-18"
        ? language === "en" ? "Fixed start: 18 April 1999. End date: 1 January 2030; years after 2025 are fictional."
          : language === "pl" ? "Stały start: 18 kwietnia 1999. Koniec: 1 stycznia 2030; lata po 2025 są fikcyjne."
            : "Sabit başlangıç: 18 Nisan 1999. Hedef: 1 Ocak 2030; 2025 sonrası kurgudur."
        : language === "en" ? "The present-day option keeps the existing start and save behavior."
          : language === "pl" ? "Współczesny wariant zachowuje obecny start i zapis gry."
            : "Günümüz seçeneği mevcut başlangıç ve kayıt davranışını korur.";
  };
  eraSelect?.addEventListener("change", updateScenarioPreview);
  seedInput?.addEventListener("input", updateScenarioPreview);
  updateScenarioPreview();
  document.querySelector("#new-game-form")?.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const eraId = data.get("eraId") || PRESENT_DAY_ERA_ID;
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
    notice = "Yeni hayat başladı.";
    weekStartSnapshot = null;
    lastWeekFeedback = "";
    persist("İlk kayıt oluşturuldu.");
    render();
    // The form is long, so the player scrolls down to start; without this the
    // new life opened scrolled past its status strip and week controls.
    if (document.scrollingElement) document.scrollingElement.scrollTop = 0;
  });
}

function renderPeople() {
  const en = window.tlabI18n?.contentLang?.() === "en";
  return state.people
    .map((person) => {
      const voice = actorVoiceLine(person.id, en);
      return `<div class="person"><p><strong>${escapeText(person.name)}</strong><small>${escapeText(person.relationType)} · ${escapeText(personStageLabel(person.id))} · ${person.memories.length} hatıra</small>${voice ? `<em>${escapeText(voice)}</em>` : ""}</p><div class="relation-wrap"><i><span style="width:${Number.isFinite(state.relationships[person.id]) ? state.relationships[person.id] : 44}%"></span></i><b class="relation">${Number.isFinite(state.relationships[person.id]) ? state.relationships[person.id] : 44}</b></div></div>`;
    })
    .join("");
}

function weeksSinceContact(person) {
  return Math.max(0, state.time.absoluteWeek - person.social.lastMeaningfulContactWeek);
}

function renderRelationshipMetrics(person) {
  const relationship = getRelationship(state, person.id);
  return `<div class="social-metrics"><span>Yakınlık <b>${relationship.closeness}</b></span><span>Güven <b>${relationship.trust}</b></span><span>Gerilim <b>${relationship.tension}</b></span></div><p class="social-metrics-note">Yakınlık bağın gücünü, güven sana duyulan inancı, gerilim ise aranızdaki sürtüşmeyi gösterir.</p>`;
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

function renderPeopleScreen() {
  const selected = getPerson(state, selectedPersonId) || state.people[0];
  selectedPersonId = selected.id;
  const stage = personStageLabel(selected.id);
  const openCase = getOpenSocialCase(state, selected.id);
  const actions = getAvailableSocialActions(state, selected.id);
  const memories = selected.memories.slice(-5).reverse();
  const milestone = selected.lifeMilestones
    ?.filter((item) => selected.knownMilestones?.includes(item.id))
    .at(-1);
  const voice = actorVoiceLine(selected.id, window.tlabI18n?.contentLang?.() === "en");
  const voiceNote = voice ? `<p class="context-note person-voice">${escapeText(voice)}</p>` : "";
  return `<div class="workspace-head"><div><p class="eyebrow">İnsanlar</p><h1>Sosyal çevre</h1></div>${renderWeekControl()}</div>
    <div class="social-layout"><section class="panel people-directory"><div class="panel-head"><div><p class="eyebrow">ÇEVRE</p><h2>Önemli kişiler</h2></div><span>${state.people.length}</span></div>${state.people.map((person) => `<button class="person-select ${person.id === selected.id ? "is-current" : ""}" data-person="${person.id}"><span><strong>${escapeText(person.name)}</strong><small>${escapeText(SOCIAL_ROLE_LABELS[person.roleId])}</small></span><b>${escapeText(personStageLabel(person.id))}</b></button>`).join("")}</section>
    <section class="panel person-detail"><div class="panel-head"><div><p class="eyebrow">KİŞİ DOSYASI</p><h2>${escapeText(selected.name)}</h2></div><span>${escapeText(stage)}</span></div><p class="context-note">${escapeText(SOCIAL_ROLE_LABELS[selected.roleId])} · Son görüşmeniz ${weeksSinceContact(selected)===0?"bu hafta":weeksSinceContact(selected)+" hafta önce"}${openCase ? ` · ${Math.max(0, openCase.dueWeek - state.time.absoluteWeek)} hafta içinde açık söz` : ""}</p>${voiceNote}<p class="context-note">${escapeText(getSocialDistanceContext(state, selected.id))}</p>${selected.id === state.social.currentPartnerNpcId ? renderHouseholdContext() : ""}${milestone ? `<p class="context-note">Bilinen gelişme: ${escapeText(milestone.text)}</p>` : ""}${getRelationshipContext(
      state,
      selected.id,
    )
      .map((note) => `<p class="context-note">${escapeText(note)}</p>`)
      .join(
        "",
      )}${renderRelationshipMetrics(selected)}<div class="social-actions">${actions.map((action) => `<button class="button decision" data-social-action="${action.id}" data-person-id="${selected.id}" ${action.availability.ok ? "" : "disabled"} title="${escapeText(action.availability.reason || "")}"><strong>${escapeText(action.title)}</strong><small>${escapeText(action.detail)}</small></button>`).join("")}</div><div class="person-memories"><p class="panel-kicker">SON ÖNEMLİ ANILAR</p>${memories.length ? memories.map((memory) => `<p><span>${memory.year}</span>${escapeText(gameplayText(memory.text))}</p>`).join("") : `<p class="empty">Henüz ortak bir anı yok.</p>`}</div>${renderResult("Bir sosyal etkileşim haftalık zaman ve odak kullanır.")} </section></div>`;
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
  const partner = state.social.currentPartnerNpcId
    ? getPerson(state, state.social.currentPartnerNpcId)
    : null;
  const attention = [...state.people].sort(
    (a, b) => b.social.tension + weeksSinceContact(b) - (a.social.tension + weeksSinceContact(a)),
  )[0];
  const knownCases = getKnownOpenCases(state);
  const personalDebts = getAllPersonalDebts();
  const obligationCount = knownCases.length + personalDebts.length;
  const recentDevelopments = state.people
    .flatMap((person) => person.memories.map((memory) => ({ person, memory })))
    .sort((a, b) => b.memory.year - a.memory.year || b.memory.week - a.memory.week)
    .slice(0, 6);
  const knownSecrets = (state.secrets || []).filter(
    (secret) => secret.knownBy?.includes("player") && secret.status !== "resolved",
  );

  return `<div class="workspace-head"><div><p class="eyebrow">Yakınlar</p><h1>Bağların</h1></div>${renderWeekControl()}</div>
    <section class="detail-summary panel">
      <div><span>Romantik durum</span><strong>${partner ? `${escapeText(partner.name)} · ${escapeText(getHouseholdSummary(state).status)}` : "Sevgili yok"}</strong></div>
      <div><span>İlgi isteyen ilişki</span><strong>${escapeText(attention.name)}</strong><small>${attention.social.tension >= 40 ? "Gerilim yükselmiş" : `${weeksSinceContact(attention)} haftadır anlamlı temas yok`}</small></div>
      <div><span>Açık sosyal mesele</span><strong>${obligationCount}</strong></div>
    </section>
    ${renderHouseholdContext()}
    ${renderMarriagePlanning()}
    ${renderAdultChoices()}
    <section class="panel"><div class="panel-head"><div><p class="eyebrow">ÖNEMLİ BAĞLAR</p><h2>Kişiler</h2></div></div><div class="overview-grid">${state.people
      .map(
        (person) =>
          `<article class="panel relationship-summary"><p class="panel-kicker">${escapeText(SOCIAL_ROLE_LABELS[person.roleId])}</p><h2>${escapeText(person.name)}</h2><p>${escapeText(personStageLabel(person.id))}</p>${renderRelationshipMetrics(person)}<button class="button button-quiet" data-open-person="${person.id}">Kişi dosyasını aç</button></article>`,
      )
      .join("")}</div></section>
    <section class="panel"><div class="panel-head"><div><p class="eyebrow">SON GELİŞMELER</p><h2>Yakın zamanda olanlar</h2></div></div><div class="history">${
      recentDevelopments.length
        ? recentDevelopments
            .map(
              ({ person, memory }) =>
                `<div class="memory"><strong>${escapeText(person.name)}</strong> · ${escapeText(gameplayText(memory.text))}</div>`,
            )
            .join("")
        : `<p class="empty">Henüz kayda değer bir gelişme yok.</p>`
    }</div></section>
    <section class="panel"><div class="panel-head"><div><p class="eyebrow">AÇIK MESELELER</p><h2>Sözler ve borçlar</h2></div><span>${obligationCount}</span></div>${
      obligationCount
        ? `${knownCases
            .map(
              (item) =>
                `<p class="open-case"><b>${escapeText(openCaseLabel(item))}</b><span>${escapeText(weeksAheadLabel(item.dueWeek))}</span></p>`,
            )
            .join("")}${personalDebts
            .map(
              ({ person, debt }) =>
                `<p class="open-case"><b>${escapeText(person.name)}: ${money(debt.payload.amount)} borçlu</b><span>Bekleniyor</span></p>`,
            )
            .join("")}`
        : `<p class="empty">Şu anda açık bir sosyal mesele yok.</p>`
    }</section>
    ${knownSecrets.length ? `<section class="panel"><div class="panel-head"><div><p class="eyebrow">ÖZEL MESELELER</p><h2>Bildiklerin</h2></div><span>${knownSecrets.length}</span></div>${knownSecrets.map((secret) => `<p class="open-case"><b>${escapeText(secret.summary)}</b><span>${secret.status === "exposed" ? "Paylaşıldı" : "Sende kaldı"}</span></p>`).join("")}</section>` : ""}
    <section class="panel"><div class="panel-head"><div><p class="eyebrow">ÇEVRELER</p><h2>Hayatındaki farklı bakışlar</h2></div></div>${[
      "family",
      "professional",
      "friends",
      "acquaintances",
    ]
      .map((circle) => {
        const context = getReputationContext(state, circle);
        return `<p class="open-case"><b>${escapeText(circle === "family" ? "Aile" : circle === "professional" ? "İş" : circle === "friends" ? "Arkadaşlar" : "Tanıdıklar")}</b><span>${escapeText(context.label)}</span></p>`;
      })
      .join("")}</section>
    <section class="panel"><div class="panel-head"><div><p class="eyebrow">KIYAS ÇEVRESİ</p><h2>Çevrenden haberler</h2></div></div>${(state.comparisonCircle?.peers || []).map((peer) => `<p class="open-case"><b>${escapeText(peer.name)} · ${escapeText(peer.relation)}</b><span>${escapeText(peer.status)}</span></p>`).join("") || `<p class="empty">Henüz çevrenden haber yok.</p>`}</section>`;
}

function renderMemories() {
  const items = state.memories.slice(-5).reverse();
  return items.length
    ? items
        .map(
          (memory) =>
            `<div class="memory"><strong>${memory.year}</strong> · ${escapeText(gameplayText(memory.text))}</div>`,
        )
        .join("")
    : `<p class="empty">Henüz önemli bir geçmiş oluşmadı.</p>`;
}

function renderYearHistory() {
  const year = state.yearlyHistory.at(-1);
  if (!year) return `<p class="empty">İlk yıl tamamlandığında burada bir dosya oluşacak.</p>`;
  return `<p class="open-case"><strong>${year.year}</strong><br>Başlangıç ${money(year.startingBalance)} · Bitiş ${money(year.endingBalance)}<br>${year.importantMemories.length} önemli kayıt</p>`;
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
  const recent = recentNotices(state,[!state.events.active&&!notice?state.memories.at(-1)?.text:null,notice]);
  return `<div class="workspace-head"><div><p class="eyebrow">Gelenler</p><h1>Şimdi ne oluyor?</h1><p class="context-note">Önce bekleyen kararlar; sonra yakın zamanda olanlar. Bir bildirime yetişmek için ekran araman gerekmiyor.</p></div>${renderWeekControl()}</div><div class="inbox-layout"><section class="panel"><div class="panel-head"><div><p class="eyebrow">ÖNCELİK</p><h2>Bu haftanın gündemi</h2></div></div>${renderAgenda()}${state.events.active ? `<p class="context-note">Açık olay seçimleri ekranda görünüyor; karar vermeden hafta ilerlemez.</p>` : ""}</section><section class="panel"><div class="panel-head"><div><p class="eyebrow">YAKLAŞAN</p><h2>Bekleyen sonuçlar</h2></div><span>${cases.length}</span></div>${cases.length ? cases.map(({item,label,next}) => `<p class="open-case"><b>${escapeText(label)} · ${escapeText(openCaseLabel(item))}</b><span>${escapeText(next)}</span></p>`).join("") : `<p class="empty">Şimdilik bekleyen mesele yok. Haftalık kararlarını rahatça verebilirsin.</p>`}</section><section class="panel"><div class="panel-head"><div><p class="eyebrow">SON YAŞANANLAR</p><h2>Hayat akışı</h2></div></div>${recent.length ? recent.map((memory) => `<p class="memory">${escapeText(gameplayText(memory.text))} <small>· ${memory.year}</small></p>`).join("") : `<p class="empty">İlk adımını attığında burada hikâyen oluşacak.</p>`}</section></div>`;
}

function renderNav() {
  return NAVIGATION_ITEMS.map(
    ({ label, view }) =>
      `<button type="button" class="nav-item ${view === activeView ? "is-active" : ""}" ${view ? `data-view="${view}"${view === activeView ? ' aria-current="page"' : ""}` : 'disabled aria-disabled="true"'}><span class="nav-mark"></span><span>${view === "banks" ? escapeText(bankText(document.documentElement?.lang || "tr", "Bankalar", "Banks", "Banki")) : label}</span></button>`,
  ).join("");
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
    ? `<strong>${escapeText(plan.goal.label)}</strong><small>İlerleme ${plan.goal.progress}% · ${plan.goal.wait ? `taahhüt karşılığı ${plan.goal.wait} hafta sonra` : `taahhüt ${plan.goal.streak}/${STREAK_PAYOFF} hafta`}</small>`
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
  return `<span class="decision-tags">${decisionTags(state, decisionId)
    .map((tag) => `<span class="decision-tag is-${tag.domain}${tag.sign > 0 ? " is-up" : " is-down"}"><span>${escapeText(DOMAIN_LABEL[tag.domain])}</span> ${tag.domain === "zaman" ? "1" : tag.sign > 0 ? "+" : "−"}${tag.carry ? ` · ${escapeText(tag.carry.replace(/ hf$/, ` ${weekUnit()}`))}` : ""}</span>`)
    .join("")}</span>`;
}

function renderEconomyContext() {
  const year = economyYear(state);
  const observed = Math.min(2025, year);
  const monthly = getMonthlySummary(state);
  return `<section class="panel period-economy" aria-label="Dönem ekonomisi">
    <div><p class="eyebrow">DÖNEM EKONOMİSİ · ${year}</p><h2>Paranın o yıldaki yüzü</h2><p>${escapeText(periodContext(state).label)}</p></div>
    <dl><div><dt>İş geliri</dt><dd>${money(monthly.income)}</dd></div><div><dt>Konut gideri</dt><dd>${money(monthly.housing)}</dd></div><div><dt>A101 poşeti</dt><dd>${money(MARKET.grocery.cost)}</dd></div></dl>
    <details><summary>Ekonomi ve takvim nasıl çalışır?</summary><p>${escapeText(periodEconomyNote(year))} Ayda dört karar haftası vardır; son hafta ayın kalan günlerini kapsar. Temel tüketim aylık bütçeye dahildir. Çarşı ek harcamadır. Doğum tarihin: ${escapeText(state.player.birthDate)}.</p><p class="economy-source">${observed} yıllık TÜFE · <a href="${ECONOMY_SOURCE.cpi}" target="_blank" rel="noopener noreferrer">endeks kaynağı</a> · <a href="${WAGE_HISTORY_SOURCE}" target="_blank" rel="noopener noreferrer">dönem ücret serisi</a> · <a href="${ECONOMY_SOURCE.redenomination}" target="_blank" rel="noopener noreferrer">TL/YTL değişimi</a></p></details>
  </section>`;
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

function renderDashboard(surface = "dashboard") {
  const depth = refreshLifeArcs(state);
  const causalEconomy = economyCausality(state);
  const remaining = Math.max(0, getWeeklyActivityLimit(state) - state.weekly.used);
  const activeCases = getPlayerVisibleOpenCases(state);
  const job = getJobById(state.career.jobId);
  const home = getHomeById(state.household.homeId);
  const monthly = getMonthlySummary(state);
  const projectedBalance = state.finances.balance + monthly.income - monthly.expenses;
  const weekPlanHtml = renderWeekPlan(activeCases, projectedBalance);
  const socialCases = activeCases.filter((item) => item.type === "social-obligation");
  const partner = state.social.currentPartnerNpcId
    ? getPerson(state, state.social.currentPartnerNpcId)
    : null;
  if (surface === "goals") return screenHead("goals") + `<section class="panel life-depth-panel"><details open><summary>Hayatının uzun vadeli gidişatı</summary><div class="panel-head"><div><p class="eyebrow">YAŞAM HARİTASI</p><h2>${depth.phase === "opening" ? "Kuruluş dönemi" : depth.phase === "midgame" ? "Yön ve yük dönemi" : "Miras dönemi"}</h2></div><span>${depth.goals.length} hedef</span></div>
      <div class="overview-grid">${Object.values(depth.arcs).filter((arc) => arc.stage !== "start" || arc.unresolvedIssue).slice(0, 6).map((arc) => `<article class="metric-panel"><p>${escapeText(LIFE_ARC_LABELS[arc.id][0].toUpperCase())}</p><strong>${escapeText({ development: "Gelişiyor", tension: "Gerilim", crisis: "Kriz", turning: "Kırılma", outcome: "Sonuç", start: "Başlangıç" }[arc.stage])}</strong><small>${escapeText(arc.unresolvedIssue || arc.opportunities[0] || "Süreç açık")}</small></article>`).join("")}</div>
      <div class="detail-summary"><div><span>Nakit güvenliği</span><strong>${Math.round(causalEconomy.safety)}/100</strong></div><div><span>Zaman baskısı</span><strong>${Math.round(causalEconomy.timePressure)}/100</strong></div><div><span>Borç</span><strong>${money(causalEconomy.debt)}</strong></div></div>
      <div class="history">${depth.goals.map((goal) => `<p class="open-case"><b>${goal.priority ? `${escapeText(PRIORITY_OPTIONS[goal.priority])} · ` : ""}${escapeText(goal.label)}</b><span>${Math.round(goal.progress)}%</span></p>`).join("") || `<p class="empty">Şu anda ayrı bir orta vadeli hedef yok.</p>`}</div>
      ${depth.echoes.length ? `<p class="context-note">Son yankı: ${escapeText(depth.echoes.at(-1).text)}</p>` : ""}
    </details></section>`;
  if (surface === "decisions") return screenHead("decisions") + `<section class="panel week-panel"><div class="panel-head"><div><p class="eyebrow">BU HAFTA</p><h2>Zamanını nasıl kullandın?</h2></div><span>${remaining} odak kaldı</span></div><p class="decision-context">Küçük kararlar 1 zaman; taşınma ve iş kurma 2, şehir değiştirme 3 zaman ister. Enerji ve para bedelleri ayrıca uygulanır. Bütün zamanı doldurmak zorunda değilsin.</p>${partnerFileLine()}${workplaceFileNote()}${riskFileLine()}${askerFileLine()}${icraFileLine()}${weekPlanHtml.top}<div class="decisions">${getAvailableDecisions(
        state,
      )
        .map((decision) => {
          const check = canApplyDecision(state, decision.id);
          return `<button class="button decision" data-decision="${decision.id}" ${check.ok ? "" : "disabled"} title="${escapeText(check.reason || "")}"><strong>${escapeText(decision.title)}</strong><small>${escapeText(decision.detail)}</small>${renderDecisionTags(decision.id)}</button>`;
        })
        .join(
          "",
        )}</div>${weekPlanHtml.more}${renderResult("Bu haftanın kararlarını ver veya zamanı ilerlet.")} </section>`;
  return `<div class="workspace-head"><div><p class="eyebrow">Bugün</p><h1>Hayatın</h1></div>${renderWeekControl()}</div>
    ${renderMonthlyCashCard(state.finances.lastMonthClose, (value, receipt) => formatPeriodMoney(value, receipt.year, `${receipt.year}-${String(receipt.month).padStart(2, "0")}-01`), remaining, document.documentElement?.lang || "tr")}
    <section class="panel first-steps"><p class="eyebrow">İLK BAKIŞTA</p><h2>Bugün ne yapmalıyım?</h2><div><p><b>1 · Bir karar seç.</b> Kartın altında zaman, para ve enerji etkisini gör.</p><p><b>2 · Önemli gelişmeye bak.</b> Gelen kutusu ve bekleyen sonuçlar üst menüde.</p><p><b>3 · Haftayı bitir.</b> Hepsini doldurman gerekmez; ay sonunda gelir ve gider otomatik işler.</p></div></section>
    ${lastWeekFeedback ? `<section class="panel"><p class="eyebrow">GEÇEN HAFTA</p><p>${escapeText(lastWeekFeedback)}</p></section>` : ""}
    ${renderParenthoodContext()}
    ${renderEconomyContext()}
    <section class="overview-grid" aria-label="Hayat özeti">
      <article class="profile-panel"><p class="panel-kicker">KARAKTER</p><h2>${escapeText(state.player.name)}</h2><p>${escapeText(state.player.profile)} · ${escapeText(state.player.city)} · ${escapeText(getEraById(state.world.eraId).title)}</p><dl><div><dt>Yaşam dönemi</dt><dd>${escapeText(getPlayerLifeStage(state).label)}</dd></div><div><dt>Yaşam yeri</dt><dd>${escapeText(home.title)}</dd></div><div><dt>İş</dt><dd>${escapeText(state.career.retirement?.status === "retired" ? "Emekli" : job?.title || "İşsiz")}</dd></div><div><dt>Ulaşım yükü</dt><dd>${escapeText(currentCommuteExplanation().label)}</dd></div></dl></article>
      <article class="metric-panel"><p>Para</p><strong>${money(state.finances.balance)}</strong><span>Aylık ${money(monthly.income)} gelir · ${money(monthly.expenses)} gider</span><small>Ay sonu tahmini: ${money(projectedBalance)}</small></article>
      <article class="body-panel"><p>BEDEN</p><div class="body-row"><span>Enerji</span><i><b style="width:${state.health.energy}%"></b></i><strong>${state.health.energy}</strong></div><div class="body-row stress"><span>Stres</span><i><b style="width:${state.health.stress}%"></b></i><strong>${state.health.stress}</strong></div><div class="body-row"><span>Sağlık</span><i><b style="width:${state.health.health}%"></b></i><strong>${state.health.health}</strong></div><small class="body-note">${escapeText(bodyRiskText())}</small></article>
      <article class="metric-panel"><p>SOSYAL</p><strong>${partner ? escapeText(partner.name) : "Sevgili yok"}</strong><span>${socialCases.length} açık sosyal mesele</span><small>${escapeText(RELATIONSHIP_STAGES[getRelationshipStage(state, "mehmet")])}: Mehmet</small></article>
    </section>
    <div class="screen-links panel"><button class="button" data-view="decisions">${escapeText(screenTitle("decisions", window.tlabI18n?.getLang?.()))}</button><button class="button button-quiet" data-view="goals">${escapeText(screenTitle("goals", window.tlabI18n?.getLang?.()))}</button></div>
    <div class="dashboard-grid">
      <aside class="right-column"><section class="panel agenda-panel"><div class="panel-head"><div><p class="eyebrow">GÜNDEM</p><h2>Gelen kutusu</h2></div></div>${renderAgenda()}</section><section class="panel people-panel"><div class="panel-head"><div><p class="eyebrow">İLİŞKİLER</p><h2>Önemli kişiler</h2></div><span>/ 100</span></div><div class="people">${renderPeople()}</div></section></aside>
      <section class="panel history-panel"><div class="panel-head"><div><p class="eyebrow">GEÇMİŞ</p><h2>Son hayat kayıtları</h2></div><span>${state.memories.length}</span></div><div class="history">${renderMemories()}</div></section>
      <section class="panel cases-panel"><div class="panel-head"><div><p class="eyebrow">AÇIK MESELELER</p><h2>Bekleyen sonuçlar</h2></div><span>${activeCases.length}</span></div>${activeCases.length ? activeCases.map((item) => `<p class="open-case"><b>${escapeText(openCaseLabel(item))}</b><span>${Math.max(0, item.dueWeek - state.time.absoluteWeek)} hafta kaldı</span>${renderIcraEvidence(item)}</p>`).join("") : `<p class="empty">Şu anda açık dosya yok.</p>`}<div class="year-file"><span>Yıl dosyası</span>${renderYearHistory()}</div></section>
    </div>`;
}

function renderWeekControl() {
  return `<div class="week-control"><span>Zaman / odak <b>${state.weekly.used} / ${Math.max(getWeeklyActivityLimit(state), state.weekly.used)}</b></span><button class="button button-primary" id="advance-week" ${state.events.active ? "disabled" : ""}>Haftayı değerlendir</button></div>`;
}

function workplaceFileNote() {
  const book = state.flags?.workplace;
  if (!book) return "";
  const lines = [book.peerShifts, book.managerLog, book.notes]
    .flatMap((list) => (Array.isArray(list) ? list : []))
    .filter((row) => row?.text)
    .sort((a, b) => (b.week || 0) - (a.week || 0))
    .slice(0, 2);
  return lines.map((row) => `<p class="context-note">${escapeText(row.text)}</p>`).join("");
}

function partnerFileLine() {
  const pending = (state.openCases || []).some((item) => item.type === "partner-month" && item.status === "pending");
  const text = state.flags?.partnerMonth?.banner?.text;
  return pending && text ? `<p class="context-note">${escapeText(text)}</p>` : "";
}

function renderCareer() {
  const active = getJobById(state.career.jobId);
  const retired = state.career.retirement?.status === "retired";
  const retirement = getRetirementEligibility(state);
  const home = getHomeById(state.household.homeId);
  const experience = experienceSummary();
  return `<div class="workspace-head"><div><p class="eyebrow">İŞ</p><h1>Çalışma hayatı</h1></div>${renderWeekControl()}</div>
    ${renderFiscalSocialSummary(state, money, document.documentElement?.lang || "tr")}
    <section class="detail-summary panel"><div><span>Çalışma durumu</span><strong>${retired ? "Emekli" : active ? escapeText(eventTitle(active)) : "İşsiz"}</strong><small>${retired ? `${money(state.career.retirement.monthlyIncome)} aylık gelir` : escapeText(getPlayerLifeStage(state).label)}</small></div><div><span>Aylık maaş</span><strong>${money(active ? getMonthlyEmploymentIncome(state) : 0)}</strong>${state.flags?.pocket?.wagePct ? `<small>Zam %${state.flags.pocket.wagePct} dahil</small>` : ""}</div><div><span>İş yükü</span><strong>${lifeLabel(active?.load || 0)}</strong></div><div><span>Güvence</span><strong>${active?.security || "—"}</strong></div><div><span>Emeklilik</span><strong>${retired ? "Tamamlandı" : retirement.eligible ? "Karar verilebilir" : "Henüz uygun değil"}</strong><small>${retired ? `H${state.career.retirement.retiredWeek}` : retirement.eligible ? `Tahmini gelir ${money(getRetirementIncomePreview(state))}` : escapeText(retirement.reason)}</small></div><div><span>${escapeText(home.title)} ulaşımı</span><strong>${escapeText(getCommuteExplanation(home.id, active?.id || null).label)}</strong><small>${escapeText(getCommuteExplanation(home.id, active?.id || null).detail)}</small></div></section>
    <section class="detail-summary panel"><div><span>İş alanı</span><strong>${escapeText(experience.familyLabel)}</strong></div><div><span>Alan deneyimi</span><strong>${experience.weeks} hafta</strong><small>${experience.months} ay</small></div><div><span>Kariyer bandı</span><strong>${escapeText(experience.band.label)}</strong></div><div><span>İş performansı</span><strong>${state.career.performance}</strong><small>${state.career.weeksInRole} hafta bu rolde</small></div><div><span>Eğitim seviyesi</span><strong>${escapeText(getEducationLevelLabel(state.education.level))}</strong><small>${state.education.fields.length ? escapeText(state.education.fields.map((field) => getFieldLabel(field)).join(" · ")) : "Alan yok"}</small></div></section>
    ${state.career.pendingJob ? `<p class="result">${escapeText(getJobById(state.career.pendingJob.jobId).title)} başlangıcı ${Math.max(0, state.career.pendingJob.startWeek - state.time.absoluteWeek)} hafta sonra.</p>` : ""}
    ${workplaceFileNote()}
    <section class="panel"><div class="panel-head"><div><p class="eyebrow">FIRSATLAR</p><h2>İş teklifleri</h2></div></div><p class="context-note">Yalnız içinde bulunduğun yılda var olan iş alanları gösterilir. Uygun olmayan teklifin altında hangi becerinin eksik olduğu yazılıdır.</p><div class="option-grid">${JOBS.filter((job) => !job.since || state.time.year >= job.since).map(
      (job) => {
        const commute = getCommuteExplanation(home.id, job.id);
        const isCurrent = state.career.jobId === job.id;
        const shownPay = isCurrent ? getMonthlyEmploymentIncome(state) : job.salary;
        const eligibility = isEligibleForJob(state, job);
        const disabled =
          retired ||
          isCurrent ||
          !eligibility.ok ||
          state.career.pendingJob ||
          state.weekly.used >= getWeeklyActivityLimit(state);
        const blockReason = retired
          ? "Emeklilikten sonra normal iş teklifleri kapalı."
          : isCurrent
          ? "Zaten bu işte çalışıyorsun."
          : !eligibility.ok
            ? eligibility.reason
            : state.career.pendingJob
              ? "Önce bekleyen iş başlangıcı sonuçlanmalı."
              : state.weekly.used >= getWeeklyActivityLimit(state)
                ? "Bu haftanın aktivite hakkı bitti."
                : "";
        const ventureNote = job.id === "shop_owner" || job.id === "startup"
          ? `<p class="context-note">Genç girişimci yolu: bu unvan mahallede ikinci ve üçüncü tezgâhın bekleme süresini kaldırır. En fazla üç tezgâh; her biri ayrı karar ister.</p>`
          : "";
        return `<article class="option-card ${isCurrent ? "is-current" : ""} ${eligibility.ok ? "" : "is-locked"}"><div><p class="panel-kicker">${isCurrent ? "AKTİF İŞ" : eligibility.ok ? "İŞ TEKLİFİ" : "KİLİTLİ"}</p><h3>${escapeText(job.title)}</h3></div><dl><div><dt>Maaş</dt><dd>${money(shownPay)}${isCurrent && state.flags?.pocket?.wagePct ? ` · zam %${state.flags.pocket.wagePct}` : ""}</dd></div><div><dt>Alan</dt><dd>${escapeText(JOB_FAMILY_LABELS[job.family] || job.family)}</dd></div><div><dt>İş yükü</dt><dd>${lifeLabel(job.load)}</dd></div><div><dt>Ulaşım</dt><dd>${escapeText(commute.label)}</dd></div><div><dt>Haftalık etki</dt><dd>Enerji ${job.energy + commute.energy} · Stres +${job.stress + commute.stress}</dd></div><div><dt>Güvence</dt><dd>${job.security}</dd></div><div><dt>Deneme süresi</dt><dd>${job.terms?.probationWeeks || 0} hafta · ${escapeText(job.terms?.review || "")} </dd></div><div><dt>Gereksinim</dt><dd>${escapeText(describeJobRequirements(job))}</dd></div></dl>${ventureNote}${eligibility.ok ? "" : `<p class="context-note">${escapeText(eligibility.reason)}</p>`}<button class="button" data-job-offer="${job.id}" ${disabled ? "disabled" : ""} title="${escapeText(blockReason)}">Teklifi kabul et</button></article>`;
      },
    ).join(
      "",
    )}</div>${active ? `<button class="button button-danger action-footer" id="quit-job" ${state.career.pendingJob || state.weekly.used >= getWeeklyActivityLimit(state) ? "disabled" : ""}>İşi bırak</button>` : ""}<div class="history career-history">${
      state.career.history?.length
        ? state.career.history
            .slice(-5)
            .reverse()
            .map(
              (entry) =>
                `<div class="memory"><strong>${entry.year}</strong> · ${escapeText(entry.label)}</div>`,
            )
            .join("")
        : `<p class="empty">Henüz bir kariyer dönüm noktası yok.</p>`
    }</div>${renderResult("Teklif kabulü bir karar hakkı kullanır. İş başlangıcı yerel erişime göre 1–2 hafta sürer; kabulden sonra Takvim’de görünür.")} </section>`;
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
  const education = state.education;
  const progress = getEducationProgress(state);
  const fields = education.fields.length
    ? education.fields.map((field) => escapeText(getFieldLabel(field))).join(" · ")
    : "Henüz alan yok";
  const blocked = Boolean(education.active) || Boolean(state.events.active);

  return `<div class="workspace-head"><div><p class="eyebrow">EĞİTİM</p><h1>Eğitim ve yeterlilik</h1></div>${renderWeekControl()}</div>
    <section class="detail-summary panel"><div><span>Eğitim seviyesi</span><strong>${escapeText(getEducationLevelLabel(education.level))}</strong></div><div><span>Alanlar</span><strong>${fields}</strong></div><div><span>Aktif program</span><strong>${progress ? escapeText(progress.path.displayName) : "Yok"}</strong>${progress ? `<small>${escapeText(getIntensityLabel(progress.intensity))}</small>` : "<small>Şu an bir programa kayıtlı değilsin.</small>"}</div><div><span>Bu ay eğitim gideri</span><strong>${money(education.tuitionOwedThisMonth)}</strong><small>Ay sonunda tahsil edilir.</small></div></section>
    ${
      progress
        ? `<section class="panel"><div class="panel-head"><div><p class="eyebrow">DEVAM EDEN</p><h2>${escapeText(progress.path.displayName)}</h2></div><span>%${progress.percent}</span></div>
      <div class="body-row"><span>İlerleme</span><i><b style="width:${progress.percent}%"></b></i><strong>${progress.points}/${progress.targetPoints}</strong></div>
      <dl class="edu-facts"><div><dt>Yoğunluk</dt><dd>${escapeText(getIntensityLabel(progress.intensity))}</dd></div><div><dt>Kalan süre</dt><dd>${progress.remainingWeeks} hafta</dd></div><div><dt>Aylık ücret</dt><dd>${money(progress.path.monthlyTuition)}</dd></div><div><dt>Haftalık yük</dt><dd>Enerji ${progress.weeklyLoad.energy} · Stres +${progress.weeklyLoad.stress}</dd></div></dl>
      <button class="button button-danger action-footer" id="stop-education">Eğitimi bırak</button><p class="context-note">Bırakırsan biriken ilerleme silinir, ödenen ücret iade edilmez ve bu ayın eğitim gideri yine tahsil edilir.</p></section>`
        : ""
    }
    <section class="panel"><div class="panel-head"><div><p class="eyebrow">PROGRAMLAR</p><h2>Eğitim yolları</h2></div></div><div class="option-grid">${EDUCATION_PATHS.map(
      (path) => {
        const affordable = state.finances.balance >= path.enrollmentFee;
        const current = education.active?.pathId === path.id;
        const fullLoad = path.load.full || { energy: 0, stress: 0 };
        const partLoad = path.load.part || { energy: 0, stress: 0 };
        return `<article class="option-card ${current ? "is-current" : ""}"><div><p class="panel-kicker">${current ? "DEVAM EDİYOR" : "PROGRAM"}</p><h3>${escapeText(path.displayName)}</h3></div><p class="context-note">${escapeText(path.summary)}</p><dl><div><dt>Süre</dt><dd>Tam ${getPathDurationWeeks(path, "full")} hafta · Yarı ${getPathDurationWeeks(path, "part")} hafta</dd></div><div><dt>Kayıt ücreti</dt><dd>${money(path.enrollmentFee)}</dd></div><div><dt>Aylık ücret</dt><dd>${money(path.monthlyTuition)}</dd></div><div><dt>Haftalık yük</dt><dd>Tam: enerji ${fullLoad.energy} · stres +${fullLoad.stress}<br>Yarı: enerji ${partLoad.energy} · stres +${partLoad.stress}</dd></div><div><dt>Kazandırır</dt><dd>${path.grantsLevel ? `${escapeText(getEducationLevelLabel(path.grantsLevel))} · ` : ""}${escapeText(getFieldLabel(path.grantsField))} alanı</dd></div></dl><div class="edu-actions">${path.allowedIntensity
          .map((intensity) => {
            const disabled = blocked || !affordable;
            const reason = education.active
              ? "Zaten devam eden bir eğitimin var."
              : state.events.active
                ? "Önce açık olayı sonuçlandır."
                : !affordable
                  ? `Kayıt için ${money(path.enrollmentFee)} gerekiyor.`
                  : "";
            return `<button class="button" data-enroll="${path.id}" data-intensity="${intensity}" ${disabled ? "disabled" : ""} title="${escapeText(reason)}">${escapeText(getIntensityLabel(intensity))} başla</button>`;
          })
          .join("")}</div></article>`;
      },
    ).join(
      "",
    )}</div>${renderResult("Eğitime kaydolmak haftalık karar hakkı kullanmaz; haftalık enerji ve stres yükü getirir.")} </section>`;
}

function renderLocationPanel(housing = false){
 const current=currentDistrict(state),selected=getDistrict(selectedDistrictId)||current||getDistrict('uskudar');
 const p=districtProfile(state,selected.id),preview={...state,household:{...state.household,location:{districtId:selected.id},semt:{...state.household.semt,live:null}}};
 const familyTravel=socialTravel(preview,'anne');
 const job=getJobById(state.career.jobId),commute=getCommuteExplanation(state.household.homeId,state.career.jobId,preview);
 const back=locationMoveQuote(state,'uskudar','family');
 const cityButtons=Object.entries(CITIES).map(([id,name])=>`<button class="button button-quiet" data-location-city="${id}" aria-pressed="${selected.city===id}">${name}</button>`).join('');
 const homes=HOMES.filter(h=>h.id!=='family').map(h=>{const q=locationMoveQuote(state,selected.id,h.id),check=locationMoveAvailability(state,selected.id,h.id);return `<article class="option-card"><h3>${escapeText(h.title)}</h3><dl><div><dt>Aylık konut tabanı</dt><dd>${money(Math.round(h.monthlyCost*p.rent))}</dd></div><div><dt>Tek seferlik taşınma</dt><dd>${money(q.cost)}</dd></div><div><dt>Zaman</dt><dd>${q.slots} karar</dd></div></dl><button class="button" data-location-move="${selected.id}" data-location-home="${h.id}" ${check.ok?'':'disabled'}>Bu bölgeye taşın</button>${!check.ok?`<p class="context-note">${escapeText(check.reason)}</p>`:''}</article>`;}).join('');
 return `<section class="panel location-panel"><div class="panel-head"><div><p class="eyebrow">${escapeText(bankText(document.documentElement?.lang || "tr", "Seçili bölge", "Selected district", "Wybrana dzielnica"))}</p><h2>${escapeText(CITIES[selected.city]+" · "+selected.name)}</h2></div></div><p class="context-note">${current?'Konumun kira, yol ve günlük bütçene yansıyor.':'Semtini seçene kadar mevcut kira ve ulaşım düzenin korunur.'} Aile ve eski arkadaş çevren İstanbul’da kalır; birlikte yaşadığın partnerin seninle taşınır.</p>${housing ? `<button class="button button-quiet" data-view="city">${escapeText(screenTitle("city", window.tlabI18n?.getLang?.()))} · ${escapeText(selected.name)}</button>` : `<div class="location-cities" role="group" aria-label="Şehir seçimi">${cityButtons}</div>${renderRegionMap(state,selected,{escapeText})}`}<div class="panel-head" id="region-selection-info"><div><p class="eyebrow">${escapeText(p.kind)}</p><h3>${escapeText(selected.name)}</h3></div></div><div class="detail-summary"><div><span>İşe yol yükü</span><strong>${escapeText(commute.label)}</strong><small>${escapeText(commute.detail)}</small></div><div><span>Aylık işe ulaşım</span><strong>${money(locationCosts(preview).transport)}</strong></div><div><span>Günlük yaşam bütçesi</span><strong>${Math.round(p.living*100)} / 100</strong><small>Mevcut diğer giderlere uygulanır</small></div><div><span>Eğitim erişimi</span><strong>${p.education?'Ek yol planlaması':'Daha yakın seçenekler'}</strong><small>${p.education?'Aktif eğitim: haftada +1 yük, −2 enerji':'Ek eğitim ulaşım yükü yok'}</small></div></div><p class="context-note">${p.rail?escapeText(p.railName)+' bu tarihte açık; ulaşım yükü hesabına dahil.':'Bu tarihte bu bölge için metro indirimi yok; otobüs, yol ve varsa deniz ulaşımı esas alınıyor.'} ${job?`Mevcut mesleğinle yeni işe geçiş: ${1+locationJobDelay(preview,job)} hafta; açık iş garantisi değildir.`:'İşsizken maaş ve işe ulaşım gideri yok; İş ekranından yeni iş seçebilirsin.'} Sosyal buluşma yakınlık etkisi: ${Math.round(6*p.social)}; eski çevreyle buluşma ${1+familyTravel.slots} karar ve ${money(familyTravel.cost)} yol bedeli kullanır (buluşmanın kendi harcaması ayrıca).</p><p class="context-note">Yerel işletme kira katsayısı ${p.rent.toFixed(2)}. Tamir/üretim, öğrenci çevresinde internet kafe veya hizmet/ticaret uyumu ciroyu etkiler; kazanç garanti değil. Mevcut işletme evle birlikte taşınmaz.</p><p class="context-note" data-location-risk>${escapeText(locationRiskCopy(preview,window.tlabI18n?.getLang?.() || "tr",selected.id))}</p>${housing ? `<div class="option-grid">${homes}</div>` : `<button class="button" data-view="home">${escapeText(screenTitle("home", window.tlabI18n?.getLang?.()))} · ${escapeText(selected.name)}</button>`}${housing && current?`<p class="context-note">Aile evine dönüş: ${money(back.cost)} · ${back.slots} zaman. İş, eğitim ve ortak ev koşulları geçerlidir.</p><button class="button button-quiet" id="return-family-area">İstanbul’daki aile evine dön</button>`:''}<details><summary>Konum hesabı hakkında</summary><p class="context-note">Kira, süre ve fırsat farkları dönem ekonomisine bağlı oyun varsayımlarıdır; ilan fiyatı veya gerçek yol tarifi değildir. Raylı ulaşım tarihleri kaynaklıdır. Şehir değiştirirken mevcut iş, okul ve işletme otomatik taşınmaz.</p></details>${renderResult()}</section>`;
}

function renderHomes() {
  const mortgageQuote = price => {
    const lang = document.documentElement?.lang || "tr";
    const down = Math.ceil(price * MORTGAGE_TERMS.downPercent / 100);
    const payment = amortizedPayment(price - down, MORTGAGE_TERMS.rateBps, MORTGAGE_TERMS.months);
    return `${money(down)} · ${MORTGAGE_TERMS.months} × ${money(payment)} · ${mortgageText("note", lang)}`;
  };
  const properties = [...state.wealth.properties.flatMap((p) => [wealthButton("property-sell", p.id, p.occupancy === "owner" ? "Evini sat" : "Aldığın evi sat", `Değer ${money(p.currentValue)}`), ...(p.occupancy === "owner" ? [] : [wealthButton(p.occupancy === "rental" ? "property-vacant" : "property-rent", p.id, p.occupancy === "rental" ? "Boş bırak" : "Kiraya ver", p.occupancy === "rental" ? "Kira kesilir" : "Aylık kira başlar")])]), wealthButton("property-owner", "cash", "Ev al", money(480000), state.finances.balance < 480000 || state.wealth.properties.some((p) => p.occupancy === "owner")), wealthButton("property-owner", "mortgage", "Ev al, borçla", mortgageQuote(480000), state.finances.balance < 144000 || state.wealth.properties.some((p) => p.occupancy === "owner")), wealthButton("property-rental", "cash", "Kiraya vereceğin evi al", money(420000), state.finances.balance < 420000 || state.wealth.properties.some((p) => p.occupancy === "rental")), wealthButton("property-rental", "mortgage", "Kiraya vereceğin evi borçla al", mortgageQuote(420000), state.finances.balance < 126000 || state.wealth.properties.some((p) => p.occupancy === "rental"))].join("");

  const activeJob = getJobById(state.career.jobId);
  const activeCommute = currentCommuteExplanation();
  const housing = getMonthlySummary(state).housingBreakdown;
  const owned = state.wealth.properties.filter((property) => property.occupancy === "owner");
  const rentals = state.wealth.properties.filter((property) => property.occupancy !== "owner");

  return `<div class="workspace-head"><div><p class="eyebrow">EV</p><h1>Evin ve yaşadığın yer</h1></div>${renderWeekControl()}</div>
    ${renderHouseholdContext()}
    <section class="detail-summary panel"><div><span>Aktif konut</span><strong>${escapeText(getHomeById(state.household.homeId).title)}</strong></div><div><span>Aylık maliyet</span><strong>${money(housing.total)}</strong>${housing.partnerContribution ? `<small>Ortak gider +${money(housing.householdExtra)} · Partner payı −${money(housing.partnerContribution)}</small>` : ""}${housing.familyContribution ? `<small>Konut ${money(housing.base)} · Aile katkısı ${money(housing.familyContribution)}</small>` : ""}</div><div><span>Çalışma yeri</span><strong>${escapeText(state.career.retirement?.status === "retired" ? "Emekli" : activeJob?.title || "İşsiz")}</strong></div><div><span>Ulaşım yükü</span><strong>${escapeText(activeCommute.label)}</strong><small>${escapeText(activeCommute.detail)}</small></div></section>
    <p class="context-note">${escapeText(PRIVACY_CONTEXT)}</p>
    ${renderLocationPanel(true)}
    <section class="panel"><div class="panel-head"><div><p class="eyebrow">EV</p><h2>Ev</h2></div><span>${state.wealth.properties.length}/3</span></div><p class="context-note">Kendi evinde kira yok. Bakım ve varsa ev borcu sürer. Kiradaki ev gelir de gider de yazar. Borç dökümü Para'da.</p><div class="wealth-grid">${properties}</div></section>
    ${renderMortgages()}
    ${renderSemtEmlak(state, { money, escapeText, regionId:(getDistrict(selectedDistrictId)||currentDistrict(state)||getDistrict("uskudar")).id, surface:"housing" })}
    <section class="panel"><div class="panel-head"><div><p class="eyebrow">MÜLKİYET</p><h2>Evlerin</h2></div><span>${owned.length + rentals.length}</span></div><p class="context-note">${owned.length ? "Bu ev senin. Katalog kirası yerine bakım ve varsa ev borcu ödüyorsun." : "Şu an aile evindesin ya da kiradasın."}${rentals.length ? ` · ${rentals.length} kiralık ev: ${rentals.filter((property) => property.occupancy === "rental").length} dolu.` : ""}</p><button class="button button-quiet" data-view="emlak">Araç ve eşya işlemleri</button></section>
    <section class="panel"><div class="panel-head"><div><p class="eyebrow">SEÇENEKLER</p><h2>Konut alternatifleri</h2></div></div><div class="option-grid">${HOMES.map(
      (home) => {
        const cost = Math.round(getMoveCost(home.id)*locationCosts(state).rent);
        const current = state.household.homeId === home.id;
        const affordable = state.finances.balance >= cost;
        const disabled =
          current ||
          !affordable || (home.id === "family" && currentDistrict(state)) ||
          state.weekly.used + 2 > getWeeklyActivityLimit(state) || state.weekly.selectedIds.some(id => id.startsWith("move-home:") || id === "move-location") ||
          state.events.active;
        const commute = getCommuteExplanation(home.id, state.career.jobId, state);
        return `<article class="option-card ${current ? "is-current" : ""}"><div><p class="panel-kicker">${current ? "MEVCUT EV" : "KONUT"} · ${escapeText(home.district)}</p><h3>${escapeText(home.title)}</h3></div><dl><div><dt>Mahremiyet</dt><dd>${lifeLabel(home.privacy)}</dd></div><div><dt>Aylık maliyet</dt><dd>${money(Math.round(home.monthlyCost*locationCosts(state).rent))}</dd></div><div><dt>İşe ulaşım</dt><dd>${escapeText(commute.label)}</dd></div><div><dt>Haftalık ulaşım</dt><dd>${escapeText(commute.detail)}</dd></div><div><dt>Taşınma</dt><dd>${money(cost)}</dd></div></dl><button class="button" data-move-home="${home.id}" ${disabled ? "disabled" : ""}>${current ? "Burada yaşıyorsun" : affordable ? "Taşın" : "Para yetersiz"}</button></article>`;
      },
    ).join(
      "",
    )}</div>${renderResult("Konut değiştirmek 2 zaman ve tek seferlik taşınma maliyeti kullanır.")} </section>`;
}

function getFriendLoanAmount() {
  const definition = getEventDefinition("loan_repayment");
  const collect = definition?.choices.find((choice) => choice.id === "collect");
  return Number.isFinite(collect?.effects?.money) ? collect.effects.money : null;
}

function wealthButton(action, value, label, detail, disabled = false) {
  const availability = getWealthActionAvailability(state, action, value);
  const reason = disabled && availability.ok ? "Bu seçenek mevcut durumda kullanılamıyor." : availability.reason || "";
  return `<button class="button decision wealth-action" data-wealth-action="${action}" data-wealth-value="${value}" ${disabled || !availability.ok ? "disabled" : ""} title="${escapeText(reason)}"><strong>${escapeText(label)}</strong><small>${escapeText(detail)}${reason ? ` · ${escapeText(reason)}` : ""}</small></button>`;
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
    ...personalDebts.map(({ person, debt }) => ({
      name: person.name,
      amount: debt.payload.amount,
    })),
    ...(friendLoan && friendLoanAmount ? [{ name: "Mehmet", amount: friendLoanAmount }] : []),
  ];
  const ledger = [...state.finances.ledger].reverse().slice(0, 40);
  return `<div class="workspace-head"><div><p class="eyebrow">Para</p><h1>Paran ve borcun</h1></div>${renderWeekControl()}</div>
    ${renderMonthlyCashCard(state.finances.lastMonthClose, (value, receipt) => formatPeriodMoney(value, receipt.year, `${receipt.year}-${String(receipt.month).padStart(2, "0")}-01`), Math.max(0, getWeeklyActivityLimit(state) - state.weekly.used), document.documentElement?.lang || "tr")}
    <p class="context-note">${escapeText(bankText(document.documentElement?.lang || "tr", "Kredi ve yatırım işlemleri Bankalar'da; hesap dökümü burada.", "Loans and investment transactions are in Banks; account statements stay here.", "Kredyty i transakcje inwestycyjne są w Bankach; wyciągi pozostają tutaj."))}</p>
    <section class="detail-summary panel wealth-summary">
      <div><span>Bakiye</span><strong>${money(state.finances.balance)}</strong></div><div><span>Net servet</span><strong>${money(worth.total)}</strong><small>Nakit ${money(worth.cash)} · ${bankText(document.documentElement?.lang || "tr", "Banka", "Bank", "Bank")}: ${money(worth.bank || 0)} · Yatırım ${money(worth.investments)} · Gayrimenkul ${money(worth.property)} · Araç/eşya ${money(worth.vehicle + worth.durables)} · İşletme (tasfiye) ${money(worth.business)} · Borç −${money(worth.debt)}</small></div>
      <div><span>Aylık gelir</span><strong>${money(monthly.income)}</strong><small>Maaş ${money(monthly.salary)}${monthly.retirementIncome ? ` · Emeklilik ${money(monthly.retirementIncome)}` : ""}${monthly.wealth.income ? ` · Kira ${money(monthly.wealth.income)}` : ""}</small></div>
      <div><span>Aylık gider</span><strong>${money(monthly.expenses)}</strong><small>Konut ${money(monthly.housing)} · Yaşam/varlık ${money(monthly.wealth.expenses)} · Ulaşım ${money(monthly.transport)} · Diğer ${money(monthly.otherExpenses)}${monthly.parenting ? ` · Çocuk ${money(monthly.parenting)}` : ""}</small></div>
      <div><span>Ay sonu tahmini</span><strong>${money(projectedBalance)}</strong></div>
    </section>
    <section class="panel"><div class="panel-head"><div><p class="eyebrow">YAŞAM STANDARDI</p><h2>Gündelik düzen</h2></div><span>${escapeText(LIFESTYLE_TIERS[state.wealth.lifestyle].label)}</span></div><p class="context-note">Daha yüksek standart yalnız daha fazla seçenek ve düzenli gider sağlar; mutluluk satın alınmaz.</p><div class="wealth-grid">${Object.entries(
      LIFESTYLE_TIERS,
    )
      .map(([id, tier]) =>
        wealthButton(
          "lifestyle",
          id,
          tier.label,
          `Aylık ${money(tier.monthly)}`,
          state.wealth.lifestyle === id,
        ),
      )
      .join("")}</div></section>
    <section class="panel"><div class="panel-head"><div><p class="eyebrow">TÜKETİM</p><h2>Çarşı</h2></div><span>ayrı ekran</span></div><p class="context-note">Kahve, gece, hediye ve riskli alışveriş Çarşı'da.</p><button class="button button-quiet" data-view="market">Çarşıya geç</button></section>
    <section class="panel"><div class="panel-head"><div><p class="eyebrow">VARLIK</p><h2>${escapeText(screenTitle("emlak", window.tlabI18n?.getLang?.()))}</h2></div></div><button class="button button-quiet" data-view="home">${escapeText(screenTitle("home", window.tlabI18n?.getLang?.()))}</button><button class="button button-quiet" data-view="emlak">${escapeText(screenTitle("emlak", window.tlabI18n?.getLang?.()))}</button></section>
    <section class="panel business-panel"><div class="panel-head"><div><p class="eyebrow">KENDİ İŞİN</p><h2>Küçük işletme kur</h2></div></div><p class="context-note">Sektör döneme göre açılır. Geçmişteki bir sektörün popüler olması garanti kazanç değildir; aylık ciro, gider, yorgunluk ve zarar ihtimali birlikte işler.</p>${state.flags.business ? `<p class="open-case"><b>${escapeText(BUSINESS_TYPES[state.flags.business.id]?.label || "İşletme")}</b><span>${state.flags.business.months} ay açık · Ölçek ${state.flags.business.level}/10 · ${state.flags.business.employees} çalışan · Borç ${money(state.flags.business.debt)}</span></p>${renderBusinessManagement()}<button class="button button-quiet" data-close-business="1">İşletmeyi sat / kapat (ekipman %25, borç düşülür)</button>` : `<div class="wealth-grid">${Object.entries(BUSINESS_TYPES).filter(([, type]) => economyYear(state) >= type.since).map(([id, type]) => { const check = businessAvailability(state, id); return `<button class="button decision" data-business="${id}" ${check.ok ? "" : "disabled"} title="${escapeText(check.reason || "")}"><strong>${escapeText(type.label)}</strong><small>${type.since} sonrası · kuruluş ${money(type.startup)} · 2 zaman · aylık sonuç değişken${check.reason ? ` · ${escapeText(check.reason)}` : ""}</small></button>`; }).join("")}</div>`}</section>
    <button class="button button-quiet" data-view="city">${escapeText(screenTitle("city", window.tlabI18n?.getLang?.()))}</button>
    ${renderSemtEmlak(state, {money, escapeText, regionId:(getDistrict(selectedDistrictId)||currentDistrict(state)||getDistrict("uskudar")).id, surface:"business"})}
    <section class="panel"><div class="panel-head"><div><p class="eyebrow">ABONELİKLER</p><h2>Düzenli hizmetler</h2></div><span>${state.wealth.subscriptions.length}</span></div><div class="wealth-grid">${Object.entries(
      SUBSCRIPTIONS,
    )
      .filter(([id, item]) => marketAvailableInYear(state, item) || state.wealth.subscriptions.some(x => x.id === id))
      .map(([id, item]) => {
        const active = state.wealth.subscriptions.some((x) => x.id === id);
        return wealthButton(
          "subscription",
          id,
          item.label,
          active
            ? `Aktif · aylık ${money(item.monthly)} · kapat`
            : `Aylık ${money(item.monthly)} · başlat`,
        );
      })
      .join("")}</div></section>
    <section class="panel"><h2>${economyText("Yatırım raporu", "Investment report")}</h2>${state.finances.ledger.filter(row=>row.category==="valuation").slice(-11).map(row=>`<p>${economyText("Hafta", "Week")} ${row.week}: ${escapeText(row.reason)}</p>`).join("") || economyText("İlk ay kapanışında gerçekleşmemiş değer değişimleri görünür.", "Unrealized value changes appear at the first month close.")}</section>
    <section class="panel"><div class="panel-head"><div><p class="eyebrow">BORÇLAR</p><h2>Borçların</h2></div><span>${money(worth.debt)}</span></div>${state.wealth.debts.length ? state.wealth.debts.map((d) => `<p class="open-case"><b>${d.type === "mortgage" ? "Ev borcu" : d.type === "vehicle" ? "Araç borcu" : "Kişisel borç"}</b><span>${money(debtBalance(d))} · aylık ${money(mortgageDue(d))}</span></p>`).join("") : `<p class="empty">${bankText(document.documentElement?.lang || "tr", "Konut, araç veya ihtiyaç kredin yok.", "No home, vehicle or personal loans.", "Brak kredytów mieszkaniowych, samochodowych lub osobistych.")}</p>`}${(state.finances.banking?.cards || []).filter(c => c.balance > 0).map(c => `<p class="open-case"><b>${bankText(document.documentElement?.lang || "tr", "Kart borcu", "Card debt", "Dług karty")}</b><span>${money(c.balance)} · ${bankText(document.documentElement?.lang || "tr", "Asgari / gecikme", "Minimum / overdue", "Minimum / zaległość")}: ${money(c.minimumDue)} / ${money(c.overdue)}</span></p>`).join("")}<p class="context-note">${escapeText(bankText(document.documentElement?.lang || 'tr', 'Ev satışı Ev ekranında; araç ve eşya satışı Araç ve Eşya ekranında. Borç kaydı burada kalır.', 'Sell housing on Home, vehicles and goods on Vehicles and Goods. Debt records stay here.', 'Mieszkania sprzedasz w Domu, pojazdy i przedmioty w ich sekcji. Zestawienie długów pozostaje tutaj.'))}</p></section>
    <section class="panel"><div class="panel-head"><div><p class="eyebrow">ALACAKLAR</p><h2>Sana borçlu olanlar</h2></div><span>${owedToPlayer.length}</span></div>${owedToPlayer.length ? owedToPlayer.map((item) => `<p class="open-case"><b>${escapeText(item.name)}</b><span>${money(item.amount)}</span></p>`).join("") : `<p class="empty">Şu anda kimsenin sana borcu yok.</p>`}</section>
    <section class="panel" data-finance-ledger><div class="panel-head"><div><p class="eyebrow">İŞLEMLER</p><h2>Son işlemler</h2></div><span>${state.finances.ledger.length}</span></div><div class="history">${ledger.length ? ledger.map((entry) => `<div class="memory"><strong>${entry.amount >= 0 ? "+" : ""}${money(entry.amount)}</strong> · ${escapeText(entry.reason)} · <span>${escapeText(weeksAgoLabel(entry.week))}</span></div>`).join("") : `<p class="empty">Henüz bir işlem kaydı yok.</p>`}</div>${renderResult("Varlıklar piyasa değeriyle, borçlar kalan anaparayla gösterilir.")} </section>`;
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
  return `<div class="workspace-head"><div><p class="eyebrow">${text("Bankalar", "Banks", "Banki")}</p><h1>${text("Hesaplar, kredi ve yatırım", "Accounts, credit and investments", "Rachunki, kredyty i inwestycje")}</h1></div>${renderWeekControl()}</div>
    <section class="detail-summary panel" data-bank-account><h2>${text("Hesap özeti", "Account overview", "Podsumowanie rachunku")}</h2><p>${text("İşlem bakiyesi", "Available transaction balance", "Dostępne środki na transakcje")}: <strong>${money(state.finances.balance)}</strong></p><p>${text("Yatırımların toplam değeri", "Total investment value", "Łączna wartość inwestycji")}: ${money(worth.investments)}</p><p class="context-note">${text("Muhasebe, borç dökümü ve ay sonu raporu Para'da.", "Accounting, debt statements and month-end reports are in Money.", "Księgowość, zestawienie długów i raporty miesięczne są w Finansach.")}</p><button class="button button-quiet" data-view="finance">${text("Para'ya geç", "Open Money", "Otwórz Finanse")}</button></section>
    ${renderResult()}
    ${renderBankAccounts(state, money, lang)}
    <details class="panel bank-directory"><summary>${text("Bankaların geçmişi ve resmî kaynaklar", "Bank history and official sources", "Historia banków i oficjalne źródła")}</summary>${renderBankHistory(state.time.date || `${economyYear(state)}-01-01`, lang)}</details>
    <section class="panel bank-panel"><div class="panel-head"><div><p class="eyebrow">BANKA</p><h2>Kredi ve geri ödeme</h2></div></div><p class="context-note" data-bank-record>${escapeText(bankRecordText(state, document.documentElement?.lang || "tr"))}</p><p class="context-note">Kredi gelir değildir: bugün nakit verir, gelecek aylara zorunlu ödeme yazar. Tutar ve toplam geri ödeme oyun içi varsayımdır; tarihsel banka teklifi değildir.</p><div class="wealth-grid">${Object.keys(CREDIT_OFFERS).map((id) => { const offer = creditOffer(state, id); const check = creditAvailability(state, id); return `<button class="button decision" data-credit="${id}" ${check.ok ? "" : "disabled"} title="${escapeText(check.reason || "")}"><strong>${escapeText(offer.label)}</strong><small>Bugün ${money(offer.cash)} · ${offer.months} ay × ${money(Math.ceil(offer.total / offer.months))} · toplam ${money(offer.total)}${check.reason ? ` · ${escapeText(check.reason)}` : ""}</small></button>`; }).join("")}</div><button class="button button-quiet" data-repay-credit="1" ${state.wealth.debts.some((debt) => debt.type === "personal") ? "" : "disabled"}>İhtiyaç kredisini erken kapat</button></section>
    <button class="button button-quiet" data-view="home">${escapeText(screenTitle("home", window.tlabI18n?.getLang?.()))} · Mortgage</button>
    ${renderExchange()}
    <section class="panel"><div class="panel-head"><div><p class="eyebrow">YATIRIMLAR</p><h2>Soyut varlık sınıfları</h2></div><span>${money(worth.investments)}</span></div><p class="context-note">Değerler ay sonunda deterministik değişir. Her işlemde %1 alış/satış farkı vardır; getiri garanti değildir.</p><div class="wealth-grid">${Object.entries(
      INVESTMENTS,
    )
      .map(([id, item]) => {
        const p = state.wealth.investments.find((x) => x.id === id);
        const pl = investmentPL(p), risk = Math.max(...item.monthlyRates.map(Math.abs)) >= .04 ? economyText("Yüksek", "High") : item.monthlyRates.some(r=>r<0) ? economyText("Orta", "Moderate") : economyText("Düşük", "Low");
        return `<article class="wealth-card"><strong>${escapeText(item.label)}</strong><small>Değer ${money(p?.value || 0)} · Maliyet ${money(p?.basis || 0)}</small><p class="investment-pl">${economyText("Gerçekleşmemiş kâr/zarar", "Unrealized P/L")}: ${money(pl.amount)} (${pl.percent.toFixed(1)}%)</p><small>${economyText("Risk", "Risk")}: ${risk} · ${economyText("Satışta %1 işlem farkı daha düşülür.", "Selling deducts a further 1% fee.")}</small><div class="wealth-actions">${wealthButton("invest-buy", id, "₺5.000 al", "İşlem farkı dahil", state.finances.balance < 5050)}${wealthButton("invest-sell", id, "₺5.000 sat", "Nakit yarat", (p?.value || 0) < 5000)}${wealthButton("invest-sell-all", id, economyText("Tümünü sat", "Sell all"), economyText("Net tutardan %1 düşülür", "A 1% fee is deducted"), !(p?.value > 0))}</div></article>`;
      })
      .join("")}</div></section>
`;
}

function renderEmlak() {
  const ownedGoods = state.wealth.durables.map((d) => `<p>${escapeText(DURABLES[d.id].label)} · ${escapeText(durableBenefit(d.id))} · ${economyText("İkinci el değeri", "Resale value")} ${money(Math.round(d.price * DURABLES[d.id].resale))}</p>${wealthButton("sell-durable", d.id, economyText("İkinci el sat", "Sell used"), economyText("1 karar; eşyanın faydası sona erer", "1 decision; ownership benefit ends"))}`).join("");
  const assetBuys = Object.entries(MARKET)
    .filter(([id, item]) => MARKET_OWNERSHIP[id] && marketAvailableInYear(state, item))
    .map(([id, item]) => wealthButton("spend", id, item.label, `${money(item.cost)} · ${marketEffectText(state, id)}`))
    .join("");
  const homeGoods = Object.entries(DURABLES)
    .filter(([id]) => ["bed", "office", "entertainment"].includes(id))
    .map(([id, item]) => wealthButton("durable", id, item.label, `${money(item.price)} · ${durableBenefit(id)} · ${economyText("1 zaman; bir kez alınabilir", "1 decision; single ownership")}`, state.finances.balance < item.price))
    .join("");
  const vehicles = state.wealth.vehicle
    ? wealthButton("vehicle-sell", "current", "Aracı sat", `Tahmini değer ${money(state.wealth.vehicle.currentValue)}`)
    : Object.entries(VEHICLES)
        .map(([id, item]) => `${wealthButton("vehicle-cash", id, item.label, `${money(item.price)} peşin`, state.finances.balance < item.price)}${wealthButton("vehicle-finance", id, `${item.label} · finansman`, `%35 peşinat · aylık gider ve borç`, state.finances.balance < Math.ceil(item.price * 0.35))}`)
        .join("");
  return `<div class="workspace-head"><div><p class="eyebrow">${escapeText(screenTitle("emlak", window.tlabI18n?.getLang?.()))}</p><h1>Araç ve kalıcı eşya</h1></div>${renderWeekControl()}</div>
    <p class="context-note">Araç ve kalıcı eşya burada. Konut işlemleri Ev ekranında, finans Bankalar ve Para ekranlarında.</p>

    <section class="panel"><div class="panel-head"><div><p class="eyebrow">ARAÇ</p><h2>Araba</h2></div><span>${state.wealth.vehicle ? escapeText(VEHICLES[state.wealth.vehicle.tier].label) : "Araç yok"}</span></div><div class="wealth-grid">${vehicles}</div></section>
    <section class="panel"><div class="panel-head"><div><p class="eyebrow">MAL VE MÜLK</p><h2>Kalıcı eşya</h2></div><span>${state.wealth.durables.length}</span></div><div class="wealth-grid">${assetBuys}${homeGoods}</div>${ownedGoods || `<p class="empty">${economyText("Henüz kalıcı eşya yok. Çarşıdan alabilirsin.", "No owned items yet. Buy them on the market street.")}</p>`}</section>`;
}

function renderMarket() {
  const groups = {};
  for (const [id, item] of Object.entries(MARKET)) {
    if (MARKET_OWNERSHIP[id] || !marketAvailableInYear(state, item)) continue;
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
  return `<div class="workspace-head"><div><p class="eyebrow">Çarşı</p><h1>Ne alacaksın?</h1></div>${renderWeekControl()}</div>
    <p class="context-note">${escapeText(periodContext(state).label)}. Temel yaşam gideri aylık bütçede; buradaki alışverişler ek tüketimdir. ${escapeText(bankText(document.documentElement?.lang || 'tr', 'Konut Ev ekranında; araç ve kalıcı eşya Araç ve Eşya ekranında.', 'Housing is on Home; vehicles and durables are on Vehicles and Goods.', 'Mieszkania są w Domu; pojazdy i trwałe przedmioty mają osobną sekcję.'))}</p>
    <div class="market-shelves" role="tablist" aria-label="Çarşı rafları">${shelves.map((shelf) => `<button type="button" class="button button-quiet${shelf.id === open ? " is-active" : ""}" data-market-shelf="${shelf.id}" aria-pressed="${shelf.id === open}">${escapeText(shelf.label)}</button>`).join("")}<button type="button" class="button button-quiet${daramcikOpen ? " is-active" : ""}" data-market-shelf="daramcik" aria-pressed="${daramcikOpen}" data-i18n-skip>${escapeText(daramcikLabel)}</button></div>
    ${daramcikOpen ? `${notice ? renderResult() : ""}${renderDaramcikShelf(state, { escapeText, lang })}` : ""}
    ${visible.map(([cat, rows]) => `<section class="panel"><div class="panel-head"><div><p class="eyebrow">RAF</p><h2>${escapeText(cat)}</h2></div><span>${rows.length}</span></div><div class="wealth-grid">${rows.map(([id, item]) => wealthButton("spend", id, item.label, `${money(item.cost)} · ${marketEffectText(state, id)}`)).join("")}</div></section>`).join("")}`;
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
  return `<div class="workspace-head"><div><p class="eyebrow">GEÇMİŞ</p><h1>Hayat kayıtları</h1></div>${renderWeekControl()}</div>
    <section class="panel"><div class="panel-head"><div><p class="eyebrow">OLAYLAR</p><h2>Yaşananlar</h2></div><span>${state.events.history.length}</span></div><div class="history">${
      entries.length
        ? entries
            .map((entry) => {
              const definition = getEventDefinition(entry.eventId);
              const choice = definition?.choices.find((item) => item.id === entry.choiceId);
              const title = definition ? definition.title : "Bir olay";
              const summary = choice ? getChoiceEffectSummary(choice) : "";
              return `<div class="memory"><strong>${escapeText(weeksAgoLabel(entry.week))}</strong> · ${escapeText(title)}${choice ? `: ${escapeText(choice.label)}` : ""}${summary ? ` — ${escapeText(summary)}` : ""}</div>`;
            })
            .join("")
        : `<p class="empty">Henüz kayıtlı bir yaşam olayı yok.</p>`
    }</div></section>`;
}

function renderYearbook() {
  const years = [...state.yearlyHistory].reverse();
  return `<div class="workspace-head"><div><p class="eyebrow">Yıl dosyası</p><h1>Tamamlanan yıllar</h1></div>${renderWeekControl()}</div>
    <section class="panel"><div class="panel-head"><div><p class="eyebrow">YILLAR</p><h2>Yıl özetleri</h2></div><span>${years.length}</span></div>${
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
              return `<div class="open-case"><b>${year.year}</b><span>Başlangıç ${money(year.startingBalance)} · Bitiş ${money(year.endingBalance)} · Net ${net >= 0 ? "+" : ""}${money(net)}</span>${details.length ? `<span>${escapeText(details.join(" · "))}</span>` : ""}${year.importantMemories.length ? `<span>${year.importantMemories.map((text) => escapeText(text)).join(" · ")}</span>` : ""}</div>`;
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
  return `<div class="workspace-head"><div><p class="eyebrow">Sen</p><h1>${escapeText(state.player.name)}</h1></div>${renderWeekControl()}</div>
    <section class="detail-summary panel">
      <div><span>Yaş</span><strong>${state.player.age}</strong><small>${escapeText(state.player.profile)}</small></div>
      <div><span>Tarih</span><strong>${escapeText(gameDateLabel(state))}</strong><small>H${state.time.weekOfMonth} · ${escapeText(getEraById(state.world.eraId).title)}</small></div>
      <div><span>Şehir</span><strong>${escapeText(state.player.city)}</strong></div>
      <div><span>Yaşam yeri</span><strong>${escapeText(home.title)}</strong><small>${home.id === "family" ? "Aileyle birlikte" : "Ayrı yaşıyor"}</small></div>
    </section>
    <section class="detail-summary panel">
      <div><span>İş</span><strong>${escapeText(state.career.retirement?.status === "retired" ? "Emekli" : job?.title || "İşsiz")}</strong>${state.career.pendingJob ? `<small>${escapeText(getJobById(state.career.pendingJob.jobId)?.title || "")} bekleniyor</small>` : ""}</div>
      <div><span>Eğitim</span><strong>${escapeText(getEducationLevelLabel(state.education.level))}</strong>${state.education.active ? `<small>Devam ediyor</small>` : ""}</div>
      <div><span>Bakiye</span><strong>${money(state.finances.balance)}</strong></div>
      <div><span>İlişki durumu</span><strong>${partner ? `${escapeText(partner.name)} · ${escapeText(getHouseholdSummary(state).status)}` : "Sevgili yok"}</strong><small>En yakın: ${escapeText(closest.name)}</small></div>
      <div><span>Beden</span><strong>Enerji ${state.health.energy}</strong><small>Stres ${state.health.stress} · Sağlık ${state.health.health}</small></div>
    </section>
    <section class="panel"><div class="panel-head"><div><p class="eyebrow">NEREDEN GELİYORSUN?</p><h2>Hayata başladığın yer</h2></div></div>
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
  const monthly = getMonthlySummary(state);
  const weeksLeftInMonth = WEEKS_PER_MONTH - state.time.weekOfMonth + 1;
  const educationProgress = getEducationProgress(state);
  const knownCases = getKnownOpenCases(state);
  const personalDebts = getAllPersonalDebts();
  const itemCount =
    knownCases.length +
    personalDebts.length +
    (state.career.pendingJob ? 1 : 0) +
    (educationProgress ? 1 : 0) +
    (state.military?.applicable && state.military.status === "pending" && state.military.dueWeek
      ? 1
      : 0);
  return `<div class="workspace-head"><div><p class="eyebrow">Hafta</p><h1>Yaklaşan işler ve randevular</h1></div>${renderWeekControl()}</div>
    <section class="panel"><div class="panel-head"><div><p class="eyebrow">AY SONU</p><h2>Düzenli tahsilat</h2></div></div><p class="context-note">${weeksLeftInMonth} hafta sonra ay kapanır: ${money(monthly.income)} gelir, ${money(monthly.expenses)} gider işlenecek.</p></section>
    <section class="panel"><div class="panel-head"><div><p class="eyebrow">BİLİNEN İŞLER</p><h2>Yaklaşan tarihler</h2></div><span>${itemCount}</span></div>${
      itemCount
        ? `${
            state.career.pendingJob
              ? `<p class="open-case"><b>${escapeText(getJobById(state.career.pendingJob.jobId)?.title || "Yeni iş")} başlıyor</b><span>${escapeText(weeksAheadLabel(state.career.pendingJob.startWeek))}</span></p>`
              : ""
          }${
            educationProgress
              ? `<p class="open-case"><b>${escapeText(educationProgress.path.displayName)} tamamlanıyor</b><span>${educationProgress.remainingWeeks} hafta içinde</span></p>`
              : ""
          }${knownCases
            .map(
              (item) =>
                `<p class="open-case"><b>${escapeText(openCaseLabel(item))}</b><span>${escapeText(weeksAheadLabel(item.dueWeek))}</span></p>`,
            )
            .join("")}${personalDebts
            .map(
              ({ person, debt }) =>
                `<p class="open-case"><b>${escapeText(person.name)}: ${money(debt.payload.amount)} borçlu</b><span>Bekleniyor</span></p>`,
            )
            .join("")}` +
          (state.military?.applicable &&
          state.military.status === "pending" &&
          state.military.dueWeek
            ? `<p class="open-case"><b>Askerlik yükümlülüğü</b><span>${escapeText(weeksAheadLabel(state.military.dueWeek))}</span></p>`
            : "")
        : `<p class="empty">Şu anda bilinen bir yükümlülüğün yok.</p>`
    }</section>`;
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
function eventTitle(definition) {
  if (window.tlabI18n?.contentLang?.() === "en" && definition.en?.title) return definition.en.title;
  return gameplayText(phraseText(definition.title));
}
function eventBody(definition) {
  if (window.tlabI18n?.contentLang?.() === "en" && definition.en?.text) return definition.en.text;
  return gameplayText(phraseText(definition.text));
}
function eventChoiceLabel(definition, choice) {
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
  const definition = base && { ...base, text: eventContext ? `${base.text} ${eventContext}` : base.text };
  if (!definition) return "";
  return `<div class="event-backdrop" role="presentation"><section class="event-card" role="dialog" aria-modal="true" aria-labelledby="event-title"><h2 id="event-title">${escapeText(eventTitle(definition))}</h2><p>${escapeText(eventBody(definition))}</p>${getBodyEventContext(state, definition) ? `<p>${escapeText(phraseText(getBodyEventContext(state, definition)))}</p>` : ""}<div class="event-choices">${definition.choices.map((choice) => `<button class="button event-choice" data-event-choice="${choice.id}" ${getEventChoiceAvailability(state, choice.id).ok ? "" : "disabled"} title="${escapeText(phraseText(getEventChoiceAvailability(state, choice.id).reason || ""))}"><strong>${escapeText(eventChoiceLabel(definition, choice))}</strong><small>${escapeText(householdChoiceDescription(definition, choice) || phraseText(getChoiceEffectSummary(choice)))}</small></button>`).join("")}</div></section></div>`;
}

function renderScenarioPanel() {
  const scenario = state?.world?.scenario;
  if (!scenario) return "";
  if (scenario.pendingEvent) {
    const event = scenario.pendingEvent;
    const citations = event.sources?.length ? `<p class="historical-citations">Kaynak: ${event.sources.map((source) => `<span><a href="${escapeText(source.url)}" target="_blank" rel="noopener noreferrer">${escapeText(source.title)}</a> · ${escapeText(source.date)} · ${escapeText(source.role)}</span>`).join(" · ")}</p>` : `<p class="historical-citations">Kurgu yaşam kararı; gerçek tarihsel olay iddiası değildir.</p>`;
    return `<section class="historical-event" aria-labelledby="historical-event-title"><p class="eyebrow">${event.year} · ${event.kind === "future" ? "OLASI GELECEK" : "HAYATINDA BİR KARAR"}</p><h2 id="historical-event-title">${escapeText(event.title)}</h2><p>${escapeText(event.body)}</p>${citations}<details><summary>Bu dönem nasıl yorumlanıyor?</summary><p class="historical-disclosure">Dönem etkileri nitelikseldir. Oyun içi para gerçek ücret verisi değildir; simülasyon takvimi sıkıştırılmıştır. 2026–2029 olayları tarihsel iddia değil, olası yaşam senaryolarıdır. 2030 özeti sona yakın kararların gecikmiş etkilerini de toplar.</p></details><div class="historical-choice-grid">${event.choices.map((choice) => `<button class="button historical-choice" data-scenario-choice="${choice.id}"><strong>${escapeText(choice.label)}</strong><small>${escapeText({ work: "Kariyer ve gelir fırsatı · enerji yükü", study: "Eğitim ve beceri · zaman/enerji bedeli", save: "Birikim ve güvenlik · bugünkü erişimden feragat", family: "Aile bağı · zaman ve bütçe yükü", move: "Yeni erişim · taşınma ve bağların bedeli", rest: "Sağlık ve toparlanma · kısa vadeli kariyer bedeli" }[choice.id])}</small><small>Bu kararın sonraki etkilerini yaklaşık bir yıl içinde görebilirsin.</small></button>`).join("")}</div></section>`;
  }
  if (scenario.completed) {
    const result = scenario.final || {};
    return `<section class="historical-result" aria-labelledby="historical-result-title"><p class="eyebrow">BU HAYATIN ÖZETİ · ${HISTORICAL_END_DATE}</p><h2 id="historical-result-title">${escapeText(result.summary || "Yaşam rotası tamamlandı.")}</h2><div class="historical-result-grid"><span>Dönem kararları <b>${result.decisions || 0}</b></span><span>Gecikmiş sonuçlar <b>${result.delayedEchoes || 0}</b></span><span>Birikim <b>${money(result.balance || 0)}</b></span><span>Sağlık <b>${result.health || 0}/100</b></span><span>Kariyer <b>${result.career || 0}/100</b></span><span>Aile bağı <b>${result.family || 0}/100</b></span></div><p class="context-note">Bu, oyun içi yaşam özeti ve kurgu kararlarının sonucudur; resmî tarih simülasyonu değildir.</p></section>`;
  }
  return `<section class="historical-strip"><span><b>${escapeText(gameplayText(scenario.pack.title))}</b> · ${escapeText(scenario.currentDate)} → ${HISTORICAL_END_DATE}</span><span>${scenario.history.length} karar hikâyene eklendi</span></section>`;
}

function screenHead(view) { return `<div class="workspace-head"><div><h1>${escapeText(screenTitle(view, window.tlabI18n?.getLang?.()))}</h1></div>${renderWeekControl()}</div>`; }
function renderSaves() {
  const lang = window.tlabI18n?.getLang?.() || "tr";
  const text = (tr,en,pl) => escapeText(bankText(lang,tr,en,pl));
  return screenHead("saves") + `<section class="panel"><p>${text("Kayıtlar bu tarayıcıda tutulur. Bir slota geçmek için açık düğmeyi kullan.","Saves stay in this browser. Use the explicit button to switch slots.","Zapisy pozostają w tej przeglądarce. Użyj przycisku, aby zmienić slot.")}</p><div class="option-grid">${listSlots(localStorage).map(slot => `<article class="option-card"><h2>Slot ${slot.slot}</h2><p>${slot.empty ? text("Boş","Empty","Pusty") : escapeText(slot.name)}${slot.empty ? "" : ` · ${slot.week} ${weekUnit()}`}</p><button class="button" data-load-slot="${slot.slot}" ${slot.empty || slot.slot === getActiveSlot(localStorage) ? "disabled" : ""}>${text("Kaydı yükle","Load save","Wczytaj zapis")}</button></article>`).join("")}</div><button class="button button-quiet" data-open-main="">${text("Başlangıç ve yeni oyun","Title screen and new game","Ekran startowy i nowa gra")}</button></section>`;
}
function renderSettings() {
  const lang = window.tlabI18n?.getLang?.() || "tr", text = (tr,en,pl) => escapeText(bankText(lang,tr,en,pl));
  return screenHead("settings") + `<section class="panel"><h2>${text("Dil","Language","Język")}</h2><div class="screen-links">${["tr","en","pl"].map(l=>`<button class="button button-quiet" data-settings-language="${l}" aria-pressed="${l===lang}">${l.toUpperCase()}</button>`).join("")}</div><label class="life-nav-remember"><input type="checkbox" data-remember-screen="">${text("Son ekranı hatırla","Remember last screen","Zapamiętaj ostatni ekran")}</label><p>${text("Hareket tercihi cihazının reduced motion ayarını izler. Menü klavye ve Escape ile kullanılabilir.","Motion follows your device reduced-motion preference. Use the menu with the keyboard and Escape.","Animacje respektują ustawienia ograniczenia ruchu urządzenia. Menu obsługuje klawiaturę i Escape.")}</p><button class="button button-quiet" data-view="saves">${escapeText(screenTitle("saves",lang))}</button><button class="button button-quiet" data-open-help="">${text("Nasıl Oynanır","How to Play","Jak grać")}</button></section>`;
}
const VIEW_RENDERERS = {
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

function render() {
  if (!state) { jobStartOutcome = null; return startScreen(loadGame(localStorage)); }
  if (jobStartOutcome && notice !== jobOutcomeNotice) jobStartOutcome = null;
  if (!weekStartSnapshot) weekStartSnapshot = snapshotWeekState(state);
  const terminal = Boolean(state.lifetime?.death);
  let workspace = terminal
    ? renderLifetimeTerminal(state)
    : (state.world?.scenario?.pendingEvent && !["dashboard","decisions"].includes(activeView) ? `<button class="button button-quiet" data-view="decisions">${escapeText(screenTitle("decisions", window.tlabI18n?.getLang?.()))}</button>` : renderScenarioPanel()) + (VIEW_RENDERERS[activeView] || renderDashboard)() +
      (activeView === "character" ? renderLineage(state) : "");
  // Keep this one result outside person inspectors and collapsed finance ledgers.
  if (jobStartOutcome) workspace = renderJobResult() + workspace;
  app.innerHTML = `
    <main class="game-frame">
      <header class="game-topbar">
        <div class="game-brand"><strong>TC SIM</strong><span>Bir hayat, bin küçük karar</span></div>
        <div class="top-meta"><span data-meta="calendar">${escapeText(gameDateLabel(state))} · H${state.time.weekOfMonth}</span><span data-meta="character"><b>${escapeText(state.player.name)}</b> · ${state.player.age}</span><span data-meta="location">${escapeText(currentDistrict(state) ? `${CITIES[currentDistrict(state).city]} / ${currentDistrict(state).name}` : state.player.city)}</span><span class="top-money" data-meta="cash">${money(state.finances.balance)}</span></div>
        <nav class="top-shortcuts" aria-label="Hızlı erişim"><button class="button button-quiet" data-view="inbox"${activeView === "inbox" ? ' aria-current="page"' : ""}>Gelen kutusu <b>${getPlayerVisibleOpenCases(state).filter((item) => item.status !== "resolved").length}</b></button><button class="button button-quiet" data-view="calendar"${activeView === "calendar" ? ' aria-current="page"' : ""}>Takvim</button><button class="button button-quiet" data-view="banks"${activeView === "banks" ? ' aria-current="page"' : ""}>${escapeText(bankText(document.documentElement?.lang || "tr", "Bankalar", "Banks", "Banki"))}</button><button class="button button-quiet" data-view="relationships"${activeView === "relationships" ? ' aria-current="page"' : ""}>İlişkiler</button><button class="button button-quiet" data-view="body"${activeView === "body" ? ' aria-current="page"' : ""}>Beden</button></nav>
        <div class="save-area"><span class="save-status" role="status">${escapeText(saveStatus)}</span><span class="slot-mini">Slot ${getActiveSlot(localStorage)}</span><button class="button button-quiet" id="help-open" aria-haspopup="dialog">? Nasıl Oynanır</button><button class="button button-quiet" id="save-game">Kaydet</button><button class="button button-quiet" id="main-menu">Ana Menü</button><button class="button button-quiet button-danger" id="new-game">Yeni oyun</button></div>
      </header>
      ${renderLifeStatus(state, { worth: netWorth(state), remaining: Math.max(0, getWeeklyActivityLimit(state) - state.weekly.used), money, language: window.tlabI18n?.getLang?.() || "tr" })}
      <div class="game-body">
        <nav class="side-nav" aria-label="Oyun bölümleri">${terminal ? "Yaşam raporu" : renderNav()}</nav>
        <section class="workspace" data-screen="${activeView}">${workspace}</section>
      </div>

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
    applyLangPhrases();
  }
  const heading = app.querySelector?.(".workspace-head h1");
  if (heading) heading.textContent = screenTitle(activeView, window.tlabI18n?.getLang?.() || "tr");
  bindLifeShell(app, activeView, window.tlabI18n?.getLang?.() || "tr", localStorage);
  bindScreenDrafts(app, activeView);

  document.querySelectorAll("[data-load-slot]").forEach(button => button.addEventListener("click", () => {
    persist(); const loaded = loadSlot(localStorage, Number(button.dataset.loadSlot));
    if (!loaded.ok) { notice = loaded.message; render(); return; }
    state = loaded.state; selectedDistrictId = null; weekStartSnapshot = null; lastWeekFeedback = ""; clearScreenDrafts(); navigateScreen("dashboard");
  }));
  document.querySelectorAll("[data-open-main]").forEach(button => button.addEventListener("click", () => document.querySelector("#main-menu")?.click()));
  document.querySelectorAll("[data-open-help]").forEach(button => button.addEventListener("click", () => document.querySelector("#help-open")?.click()));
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
    if (result.ok) { clearScreenDrafts(); activeView = "dashboard"; weekStartSnapshot = null; lastWeekFeedback = ""; }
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
    const result = presentDecision(() => applyWealthAction(state, button.dataset.wealthAction, button.dataset.wealthValue));
    notice = result.message || result.reason;
    persist();
    render();
  }));
  document.querySelectorAll("[data-credit]").forEach((button) => button.addEventListener("click", () => { const result = presentDecision(() => takeCredit(state, button.dataset.credit)); notice = result.message || result.reason; persist(); render(); }));
  document.querySelector("[data-repay-credit]")?.addEventListener("click", () => { const result = presentDecision(() => repayCredit(state)); notice = result.message || result.reason; persist(); render(); });
  document.querySelectorAll('[data-business-manage]').forEach(button=>button.addEventListener('click',()=>{const result=presentDecision(() => manageBusiness(state,button.dataset.businessManage));notice=result.message||result.reason;persist();render();}));
  document.querySelectorAll('[data-exchange]').forEach(button=>button.addEventListener('click',()=>{const result=presentDecision(() => tradeExchange(state,button.dataset.exchange,button.dataset.side,Number(button.dataset.quantity)));notice=result.message||result.reason;persist();render();}));
  document.querySelectorAll("[data-business]").forEach((button) => button.addEventListener("click", () => { const result = presentDecision(() => startBusiness(state, button.dataset.business)); notice = result.message || result.reason; persist(); render(); }));
  document.querySelector("[data-close-business]")?.addEventListener("click", () => { const result = presentDecision(() => closeBusiness(state)); notice = result.message || result.reason; persist(); render(); });
  document.querySelectorAll("[data-decision]").forEach((button) =>
    button.addEventListener("click", () => {
      const result = presentDecision(() => applyDecision(state, button.dataset.decision));
      notice = result.reason || result.message;
      persist();
      render();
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
      render();
    }),
  );
  document.querySelectorAll("[data-open-person]").forEach((button) =>
    button.addEventListener("click", () => {
      selectedPersonId = button.dataset.openPerson;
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
      const before = snapshotJobStart(state);
      const result = presentDecision(() => resolveEvent(state, button.dataset.eventChoice));
      notice = result.message;
      jobStartOutcome = buildJobStartOutcome(before, state, result, button.dataset.eventChoice);
      jobOutcomeNotice = notice;
      jobOutcomeFresh = Boolean(jobStartOutcome);
      jobOutcomeEmphasis = jobOutcomeFresh;
      jobOutcomeSettled = false;
      persist();
      render();
    }),
  );
  document.querySelector("#advance-week")?.addEventListener("click", () => {
    const before = weekStartSnapshot || snapshotWeekState(state);
    const result = advanceWeek(state);
    if (result.ok) {
      const daramcikNote = processDaramcikWeek(state);
      const changes = summarizeWeek(before, state);
      notice = changes.length
        ? changes.map((change) => describeWeeklyChange(change)).join(" · ")
        : "Sakin bir hafta geçti.";
      if (daramcikNote) notice = `${localizeDaramcik(daramcikNote, window.tlabI18n?.getLang?.() || "tr")} ${notice}`;
      const pocketBanner = state.flags?.pocket?.banner;
      const calendarBanner = state.flags?.calendar?.banner;
      const partnerBanner = state.flags?.partnerMonth?.banner;
      const riskBanner = state.flags?.risk?.banner;
      const askerBanner = state.flags?.askerlik?.banner;
      const icraBanner = state.flags?.icra?.banner;
      const banners = [partnerBanner, riskBanner, askerBanner, icraBanner, calendarBanner, pocketBanner].filter((banner) => banner?.text && banner.week === state.time.absoluteWeek);
      if (banners.length) notice = `${banners.map((banner) => banner.text).join(" ")} ${notice}`.trim();
      lastWeekFeedback = notice;
      weekStartSnapshot = null;
    } else {
      notice = result.messages.join(" ");
    }
    persist();
    render();
  });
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
    lastWeekFeedback = "";
    render();
  });
  // The root screen, reached without discarding anything: the life is saved
  // first so returning to it is never a way to lose the run.
  document.querySelector("#main-menu")?.addEventListener("click", () => {
    persist();
    state = null;
    notice = "";
    weekStartSnapshot = null;
    lastWeekFeedback = "";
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
  const fields = [...document.querySelectorAll("#new-game-form [name]")]
    .map(field => [field.name, field.value]);
  const focusedName = document.activeElement?.name;
  startScreen(startLoadResult);
  for (const field of document.querySelectorAll("#new-game-form [name]")) {
    const saved = fields.find(([name]) => name === field.name);
    if (saved) field.value = saved[1];
    if (field.name === focusedName) field.focus();
  }
});

window.addEventListener?.("keydown", (event) => {
  if (event.key === "Escape" && helpOpen) {
    helpOpen = false;
    render();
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
 return new Intl.NumberFormat('tr-TR',{maximumFractionDigits:year<2005?2:6}).format(nominal)+' '+(year<2005?'TL (eski)':year<2009?'YTL':'TL');
}
function renderExchange() {
 const positions=exchangePortfolio(state);
 return `<section class="panel"><div class="panel-head"><div><p class="eyebrow">DÖVİZ VE ALTIN</p><h2>Büro ve portföy</h2></div></div><p class="context-note">Alırken büro satış fiyatını, satarken büro alış fiyatını kullanırsın. İşlem ücreti toplam tutara dahildir; fiyat değişince varlıklarının değeri de değişir.</p><details><summary>Kur, altın ve işlem fiyatı nasıl hesaplanır?</summary><p class="context-note">Gösterge kur işlem fiyatı değildir. Son kaynaklı kur taşınır; büro makası ve %0,2 ücret oyun varsayımıdır. Altın: önceki tamamlanmış ayın ons ortalaması × USD kuru × saf gram / 31,1034768. Kaynak ufkundan sonrası açıkça kurgu senaryodur.</p></details><div class="wealth-grid">${Object.entries(EXCHANGE_ASSETS).filter(([id,a])=>id!=='DEM'||state.time.date<'2002-01-01'||positions.some(p=>p.id===id)).map(([id,a])=>{
 const q=exchangeQuote(state,id),p=positions.find(p=>p.id===id);
 if(!q)return `<article class="wealth-card"><strong>${escapeText(a.label)}</strong><small>Bu tarihte doğrulanmış fiyat bulunmuyor; işlem kapalı.</small></article>`;
 const button=side=>{const check=exchangeAvailability(state,id,side,a.step);return `<button class="button button-quiet" data-exchange="${id}" data-side="${side}" data-quantity="${a.step}" ${check.ok?'':'disabled'} title="${escapeText(check.reason||'')}">${a.step} ${side==='buy'?'al':'sat'}</button>`;};
 return `<article class="wealth-card"><strong>${escapeText(a.label)}</strong><small>${q.future?'KURGU SENARYO · ':''}Kaynak: ${q.sourceDate}${q.goldMonth?' · Altın ayı '+q.goldMonth:''}</small><p>1 birim gösterge: ${exchangeRateLabel(q.reference)}<br>Büro alış: ${exchangeRateLabel(q.bid*q.unit)} · satış: ${exchangeRateLabel(q.ask*q.unit)}</p><small>TL bakiyenin alış karşılığı: ${Math.max(0,state.finances.balance/(q.ask*(1+q.fee))).toLocaleString('tr-TR',{maximumFractionDigits:2})}</small><p>Miktar ${p?.quantity||0} · Maliyet ${money(p?.basis||0)}<br>Net değer ${money(p?.value||0)} · Kâr/zarar ${money(p?.profit||0)}</p>${!q.available?`<small>${escapeText(q.reason)}</small>`:''}<div class="wealth-actions">${button('buy')}${button('sell')}</div></article>`;
 }).join('')}</div><details><summary>Son işlemler ve fiyat yöntemi</summary><p>TCMB gösterge ve efektif kur bültenleri; Dünya Bankası Pink Sheet altın; Darphane ziynet saf gramları. Kaynaklar çeyreklik örneklenmiştir, günlük seri değildir. 2002 sonrası eski mark satışı 1 EUR = 1,95583 DEM sabit paritesiyle hesaplanır. Tarihsel popülerlik istatistiği iddiası yok; ana dövizlerde daha dar oyun makası uygulanır.</p>${(state.wealth.exchange?.history||[]).slice(-12).reverse().map(r=>`<p>${escapeText(r.date)} · ${escapeText(r.id)} · ${r.quantity} ${r.side==='buy'?'alış':r.side==='gift'?'hediye':'satış'} · ${money(r.cash)} · Satıştan doğan kâr/zarar ${money(r.realized)}</p>`).join('')}</details></section>`;
}
function renderBusinessManagement(){
 const b=state.flags.business,r=b.lastResult;
 return `${r?`<p>Ciro ${money(r.revenue)} · Tedarik ${money(r.supply||0)} · Ücret ${money(r.wages||0)} · Kira ${money(r.rent||0)} · Operasyon ${money(r.operations||0)} · Faiz ${money(r.interest||0)} · Vergi ${money(r.tax||0)} · Anapara ${money(r.principal||0)} · Net ${money(r.net)}</p>`:''}<p class="context-note">Gider oranları ve kriz etkileri simülasyondur; tarihsel şirket bilançosu veya vergi tarifesi değildir. Altı ardışık zarar ayı ve nakit açığı iflasa yol açabilir.</p><div class="wealth-actions">${[['expand',`Kapasiteyi büyüt · ${money(BUSINESS_TYPES[b.id].startup*2**(b.level-1))}`],['hire',`Çalışan al · ${money(9000)} giriş + aylık ücret`],['shrink','Küçül'],['loan','İşletme kredisi'],['restructure','Borcu yapılandır (+%8)']].map(([id,label])=>`<button class="button button-quiet" data-business-manage="${id}" ${state.events.active || state.weekly.used + businessTimeCost(id) > getWeeklyActivityLimit(state) || state.weekly.selectedIds.includes(`business:${id}`) ? "disabled" : ""}>${label} · ${businessTimeCost(id)} zaman</button>`).join('')}</div>`;
}
