import {
  createGame,
  expandGame,
  loadExpansionRuntime,
  resolveAction,
  getActions,
  getClock,
  getGoals,
  getNpcLocation,
  getDeepView,
  previewAction,
  getCalendarView,
  getAppointmentOptions,
  getCityView,
  getLivingView,
  getIntentActions,
  getEmergentView,
  getLifeView,
  getSocietyView,
  getDecisionView,
  getDaramcikView,
} from "./engine.mjs";
import { renderCounters, renderFeed } from "./daramcik-ui.mjs";
import { renderCitizen, renderPhoneBar, renderPhoneHome, renderRides, renderShop } from "./phone.mjs";
import { careMoves, pulseOf, renderWatch, watchAlert } from "./watch.mjs";
import { faceOf, icon } from "./icons.mjs";
import { advanceMove, openDecisions, suggestMoves } from "./suggest.mjs";
import { cityOf, createScene } from "./masa-scene.mjs";
import {
  areaOf,
  changesOf,
  monthOf,
  pageName,
  renderHud,
  renderNav,
  renderOutcome,
  renderPages,
  renderPlace,
  renderRack,
  renderTools,
  say,
} from "./masa-ui.mjs";
import {
  DISTRICTS,
  JOBS,
  NPCS,
  COURSES,
  HOMES,
  EVENTS,
  TRAITS,
  EDUCATIONS,
  SKILLS,
  ITEMS,
} from "./content.mjs";
import { getStoryView } from "./life-chains.mjs";
import {
  renderCareer,
  renderFreelance,
  renderFinance,
  renderNetwork,
  renderStoryCards,
  renderWaiting,
  renderPlanning,
  renderBusiness,
  renderPreview,
} from "./deep-ui.mjs";
import {
  renderToday,
  renderCityMap,
  renderCalendar,
  renderProposal,
  renderProjects,
  renderPublicNpc,
  renderIntentComposer,
  renderWorldBulletin,
  renderLivingEconomy,
} from "./living-ui.mjs";
import {
  renderSystemicEvents,
  renderCausalHistory,
  renderPolicies,
  renderHousehold,
  renderSecondaryProfile,
  renderRoles,
  renderEmployer,
  renderDistrictConditions,
  renderFirstFive,
  renderHabits,
} from "./emergent-ui.mjs";
import {
  loadGameLocked,
  saveGameLocked,
  loadExpansionLocked,
  saveExpansionLocked,
  exportGame,
  importGame,
  isExpansionSave,
  SAVE_KEY,
  BACKUP_KEY,
} from "./persistence.mjs";
import {
  initLocale,
  localizeTree,
  markOriginalRecords,
  translateText,
  money as formatMoney,
  number,
  getLanguage,
  chooseLanguage,
} from "./i18n.mjs";
import {
  renderDecisionDesk,
  renderPaymentConsent,
  renderRoutineRecovery,
  renderSocietyOffers,
  renderSocietyChronology,
  renderSocietyProfile,
  renderSocietyDistrict,
} from "./society-ui.mjs";

const $ = (selector, root = document) => root.querySelector(selector);
const esc = (value) =>
  String(value ?? "").replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
  );
const money = formatMoney;
const title = (value) => value?.name ?? value?.title ?? "";
const lookup = (list, id) => list.find((entry) => entry.id === id);
const clockText = (minute) =>
  typeof minute === "number"
    ? `${String(Math.floor(minute / 60)).padStart(2, "0")}:${String(minute % 60).padStart(2, "0")}`
    : minute;
const achievementNames = {
  "first-30-days": "İlk 30 gün",
  "first-certificate": "İlk sertifika",
  partnership: "Paylaşılan hayat",
  "first-shift": "İlk vardiya",
};
const districtName = (id) => title(lookup(DISTRICTS, id)) || id;
// Deterministic code-drawn portraits: every person keeps one face across sessions.
const PORTRAIT_SKIN = ["#f2d3b8", "#e6bc98", "#d4a27a", "#b9825c", "#8f5f40", "#f0c9a8"];
const PORTRAIT_HAIR = ["#1d1714", "#3b2a20", "#5c3d26", "#8a5a33", "#b9a48c", "#2b2b30", "#6e2f20"];
const PORTRAIT_SHIRT = ["#2f6b57", "#3f5f86", "#8c342c", "#6b5b95", "#a8743a", "#44515c", "#7a8f4e"];
const PORTRAIT_BG = ["#e7dfcd", "#dfe6e0", "#e9ddd4", "#dde2ea", "#ece4d2"];
function portraitHash(text) {
  let h = 2166136261;
  for (const ch of String(text || "")) h = Math.imul(h ^ ch.codePointAt(0), 16777619);
  return h >>> 0;
}
// A face should fit the name: long hair or a bun is not given to Mert, nor a beard to Aylin.
const WOMEN = /^(ada|aslı|aylin|ayşe|banu|dilan|ece|elif|fatma|gizem|ipek|irem|leyla|naz|öykü|pınar|selin|sibel|umay|yağmur|zeynep)$/;
const MEN = /^(ahmet|arda|baran|can|cem|ege|emre|hakan|halil|kaya|kerem|mehmet|mert|mete|mustafa|okan|selim|tarık|toprak|umut|yağız)$/;
function portrait(seed, name = "") {
  const h = portraitHash(seed), pick = (list, shift) => list[(h >>> shift) % list.length], first = String(name).trim().split(/\s+/)[0].toLocaleLowerCase("tr");
  const man = MEN.test(first), styles = WOMEN.test(first) ? [2, 3, 4, 2] : man ? [0, 1, 4, 5] : [0, 1, 4];
  const skin = pick(PORTRAIT_SKIN, 0), hair = pick(PORTRAIT_HAIR, 4), shirt = pick(PORTRAIT_SHIRT, 8), bg = pick(PORTRAIT_BG, 12);
  const style = pick(styles, 16), beard = man && (h >>> 20) % 3 === 0, glasses = (h >>> 23) % 5 === 0;
  const hairShapes = [
    `<path d="M11 18c0-7 4-11 9-11s9 4 9 11c-2-3-5-5-9-5s-7 2-9 5z" fill="${hair}"/>`,
    `<path d="M10 19c0-8 5-12 10-12 6 0 10 4 10 11-4-1-8-4-10-7-2 4-6 7-10 8z" fill="${hair}"/>`,
    `<path d="M10 20c0-9 4-13 10-13s10 4 10 13v12c-2-2-3-6-3-11-2-3-4-5-7-5s-5 2-7 5c0 5-1 9-3 11z" fill="${hair}"/>`,
    `<circle cx="20" cy="5.5" r="4" fill="${hair}"/><path d="M11 18c0-7 4-11 9-11s9 4 9 11c-3-3-6-4-9-4s-6 1-9 4z" fill="${hair}"/>`,
    `<g fill="${hair}"><circle cx="13" cy="13" r="4"/><circle cx="18" cy="9.5" r="4.4"/><circle cx="23.5" cy="9.5" r="4.4"/><circle cx="27.5" cy="13.5" r="4"/></g>`,
    `<path d="M12 15c1-5 4-7 8-7s7 2 8 7c-2-1-5-2-8-2s-6 1-8 2z" fill="${hair}" opacity=".55"/>`,
  ];
  return `<svg class="portrait" viewBox="0 0 40 46" aria-hidden="true" focusable="false"><rect width="40" height="46" rx="7" fill="${bg}"/><path d="M5 46c1-8 7-12 15-12s14 4 15 12z" fill="${shirt}"/><rect x="17" y="27" width="6" height="7" rx="2" fill="${skin}"/><ellipse cx="20" cy="20" rx="8.6" ry="10" fill="${skin}"/>${hairShapes[style]}<g fill="#2a211c"><circle cx="16.6" cy="20.5" r="1.05"/><circle cx="23.4" cy="20.5" r="1.05"/></g><path d="M14.8 17.6h3.2M22 17.6h3.2" stroke="${hair}" stroke-width="1.1" stroke-linecap="round"/><path d="M17.6 25.6q2.4 1.6 4.8 0" stroke="#7a3f33" stroke-width="1" fill="none" stroke-linecap="round"/>${beard ? `<path d="M12.4 22c.6 6 3.8 9 7.6 9s7-3 7.6-9c-1.6 3-4.4 4.4-7.6 4.4s-6-1.4-7.6-4.4z" fill="${hair}" opacity=".85"/>` : ""}${glasses ? `<g fill="none" stroke="#2a211c" stroke-width=".9"><circle cx="16.6" cy="20.5" r="2.6"/><circle cx="23.4" cy="20.5" r="2.6"/><path d="M19.2 20.5h1.6"/></g>` : ""}</svg>`;
}
const duration = (minutes) =>
  !minutes
    ? "Anında"
    : minutes >= 60
      ? `${Math.floor(minutes / 60)} sa${minutes % 60 ? ` ${minutes % 60} dk` : ""}`
      : `${minutes} dk`;
let state = null,
  tab = "board",
  selectedDistrict = "kadikoy",
  selectedNpc = "",
  actions = [],
  deepView = null,
  storyViews = [],
  cityView = null,
  livingView = null,
  calendarView = null,
  emergentView = null,
  lifeView = null,
  societyView = null,
  decisionView = null,
  householdChoice = "",
  calendarDay = null,
  calendarMode = "day",
  appointmentDraft = null,
  editingEntry = "",
  proposalOpen = false,
  previewPayload = null,
  intentFilters = { intent: "all", query: "", npcId: "", location: "" },
  lastOutcome = null,
  recentMoves = [],
  cardTall = false,
  saveStatus = "",
  busy = false;
const app = $("#app"),
  dialog = $("#menu-dialog");
const embedded = window.self !== window.top;
/** The browser tells a framed page nothing about notches and home bars; the portal page around it knows them. */
function readSafeAreas() {
  try {
    const outer = window.parent, probe = outer.document.createElement("div"), own = document.documentElement.style;
    probe.style.cssText = "position:fixed;visibility:hidden;pointer-events:none;padding:0 env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px)";
    outer.document.body.append(probe);
    const style = outer.getComputedStyle(probe);
    own.setProperty("--safe-right", style.paddingRight);
    own.setProperty("--safe-bottom", style.paddingBottom);
    own.setProperty("--safe-left", style.paddingLeft);
    probe.remove();
  } catch { /* framed by another site: the browser's own values stay */ }
}
if (embedded) {
  document.documentElement.classList.add("embedded");
  readSafeAreas();
  addEventListener("resize", readSafeAreas);
}
let noticeTimer;
let saveToken = null,
  expansionToken = null,
  expansionProblem = "",
  restartFrom = null,
  unsaved = false,
  recoverySaves = [];
async function saveCurrent(current, expected = saveToken) {
  const result = current.expansion
    ? await saveExpansionLocked(current, undefined, expansionToken)
    : await saveGameLocked(current, undefined, expected);
  recoverySaves = result.recoverySaves ?? recoverySaves;
  unsaved = !result.ok;
  if (result.ok) {
    if (current.expansion) {
      expansionToken = result.token;
      expansionUpdates?.postMessage(null);
    } else saveToken = result.token;
  }
  return result;
}
let expansionUi, expansionPreview, expansionUpdates;
let creationUi;
async function prepareCreation() {
  creationUi ??= await import("./expansion-ui.mjs");
}
async function prepareExpansionPreview() {
  expansionPreview ??= await import("./expansion-preview.mjs");
}
async function prepareExpansion() {
  const [runtime] = await Promise.all([loadExpansionRuntime(), prepareCreation(), prepareExpansionPreview()]);
  expansionUi = { ...creationUi, getExpansionView: runtime.getExpansionView };
  expansionUpdates ??= expansionUi.observeExpansionSaves(() => refreshRemoteSave(true));
}
const EXPANSION_LOAD_ERROR = "Nesiller yüklenemedi. Mevcut kayıt korundu.";
let initialLoad;
try {
  initialLoad = await loadGameLocked();
  state = initialLoad.state;
  saveToken = initialLoad.token;
  recoverySaves = initialLoad.recoverySaves ?? [];
  saveStatus = initialLoad.message || "";
  const expansion = await loadExpansionLocked();
  expansionToken = expansion.token;
  if (expansion.state) {
    try {
      await prepareExpansion();
      state = expansion.state;
      saveStatus = expansion.message;
    } catch {
      expansionProblem = saveStatus = EXPANSION_LOAD_ERROR;
    }
  } else if (expansion.saved) {
    expansionProblem = expansion.message;
    saveStatus = expansion.message;
  }
} catch {
  initialLoad = {
    message: "Tarayıcı kaydına ulaşılamadı. Oyunu oynayabilir, kaydını dosyaya indirebilirsin.",
  };
}
if (state) selectedDistrict = state.expansion && expansionUi ? expansionUi.getExpansionView(state).districts.place.districtId : state.location;
const languageControl = () =>
  embedded
    ? ""
    : `<label class="language-field"><span class="sr-only">Dil</span><select data-game-language aria-label="Dil">${["tr", "en", "pl"].map((l) => `<option value="${l}" ${l === getLanguage() ? "selected" : ""}>${l.toUpperCase()}</option>`).join("")}</select></label>`;
const option = (entry, selected) =>
  `<option value="${esc(entry.id)}" ${entry.id === selected ? "selected" : ""}>${esc(title(entry))}</option>`;

const presentOutcome = message => expansionUi && state?.expansion ? expansionUi.localizeExpansionOutcome(message, getLanguage()) : message;
const presentForecast = forecast => ({ ...forecast, message: forecast.message && presentOutcome(forecast.message), consequences: forecast.consequences?.map(presentOutcome) });
/** Moves of the wider world bring their own translations; the catalogue covers the rest. */
const inWords = action => expansionUi && state?.expansion ? expansionUi.translateExpansionAction(action, getLanguage()) : action;
const currentPlace = () => state?.expansion && expansionUi ? expansionPreview.placeLabel(cachedView("expansion", () => expansionUi.getExpansionView(state)), getLanguage(), expansionUi.localizeLivingText) : districtName(state.location);
/**
 * A short note on top of everything, the open menu included. A finished move is `quiet`:
 * its result already lies on the slip above the rack, so only assistive tech hears it here.
 */
function announce(message, error = false, quiet = false) {
  const el = $("#notice"), seen = error || !quiet;
  clearTimeout(noticeTimer);
  hideNotice();
  el.textContent = translateText(presentOutcome(message));
  el.className = `notice visible${error ? " error" : seen ? "" : " quiet"}`;
  // Just above the rack, on a phone above or beside the place card, so it hides no move; over an open dialog, at its foot.
  const boxOf = (what) => { const it = dialog.open ? null : $(what); return it?.getClientRects().length ? it.getBoundingClientRect() : null; };
  const card = window.innerWidth < 960 && boxOf(".is-table .place-card, .is-open > .event-card"), beside = card && card.right < window.innerWidth * 0.75,
    floor = card && !beside && card.top > window.innerHeight * 0.4 ? card.top : boxOf(".tray")?.top;
  el.style.setProperty("--lift", `${Math.round(floor ? window.innerHeight - floor + 10 : 16)}px`);
  el.style.setProperty("--from", `${beside ? Math.round(card.right + 8) : 12}px`);
  if (seen && el.showPopover) {
    el.popover = "manual";
    el.showPopover();
  }
  // Long enough to read, no longer: a few words are gone in four seconds.
  noticeTimer = setTimeout(hideNotice, error ? 12000 : Math.min(6500, 3000 + el.textContent.length * 50));
}
function hideNotice() {
  const el = $("#notice");
  el.classList.remove("visible");
  el.removeAttribute("popover");
}
function updateSaveStatus() {
  const status = $(".save-state");
  if (status) status.textContent = translateText(saveStatus);
}
function badge(text, kind = "") {
  return `<span class="badge ${kind}">${esc(text)}</span>`;
}
/** The tab above already names the page, so the same heading is kept for assistive tech only. */
function sectionHeader(heading, copy = "") {
  return `<header class="section-heading"><h2 tabindex="-1" id="panel-heading" ${heading === pageName(tab) ? 'class="sr-only" data-localized' : ""}>${esc(heading)}</h2>${copy ? `<p>${esc(copy)}</p>` : ""}</header>`;
}
function renderGenerations(panel = tab) {
  const header = (name, region, description) => sectionHeader(pageName(panel), state.expansion ? "" : description);
  return expansionPreview.renderGenerations(
    state, expansionUi, cachedView, actions, actionCard, header,
    money, esc, getLanguage(), expansionProblem, panel, selectedDistrict,
  );
}

function meter(label, value, inverse = false) {
  const v = Math.max(0, Math.min(100, Math.round(value || 0)));
  return `<div class="meter ${inverse ? "inverse" : ""} ${inverse ? (v > 70 ? "low" : "") : v < 30 ? "low" : ""}"><span>${esc(label)} <b>${v}</b></span><meter min="0" max="100" value="${v}" aria-label="${esc(label)}">${v}</meter></div>`;
}
function renderStart() {
  creationUi.renderStart({ app, esc, option, languageControl, embedded, canResume: Boolean(restartFrom) });
}

/**
 * What is weighed when choosing is told at once: the outcome of an answer, the terms of a contract, a loan or a
 * purchase that stays, the pay of a job, the length of a course. Everyday moves keep it behind the info button.
 */
const TERMS = /^(?:(?:event|story|systemic|economy|household:buy|business:start|freelance:accept|district:apply|loan)(?::|$)|finance:(?!reserve))/;
function noteOf(a) {
  if (TERMS.test(a.id)) return esc(a.description);
  const [kind, id] = a.id.split(":"), job = kind === "apply" && lookup(JOBS, id), course = kind === "enroll" && lookup(COURSES, id);
  const told = job
    ? `${districtName(job.district)}, ${say(`vardiyası ${money(job.wage)}`, `${money(job.wage)} a shift`, `${money(job.wage)} za zmianę`)}`
    : course ? `${translateText(title(lookup(SKILLS, course.skill)))}, ${say(`${course.sessions} ders`, `${course.sessions} lessons`, `liczba lekcji: ${course.sessions}`)}` : "";
  return told && `<span data-localized>${esc(told)}</span>`;
}
/** One move, one row: what it is, how long and how much. The rest is one tap away. */
function actionCard(a, compact = false, localized = false) {
  if (!localized) a = inWords(a);
  const aid = `reason-${a.id.replace(/[^a-zA-Z0-9_-]/g, "-")}`, face = faceOf(a.id);
  const zeroCost = a.id.startsWith("business:")
    ? ({ tr: "Kişisel ödeme yok", en: "No personal payment", pl: "Brak płatności osobistej" })[getLanguage()] || "Kişisel ödeme yok"
    : "Ücretsiz";
  const cost = a.cost > 0 ? money(a.cost) : a.cost < 0 ? `+${money(-a.cost)}` : zeroCost, tone = a.cost > 0 ? "" : a.cost < 0 ? " income" : " is-free";
  return `<article data-catalogue class="action-card ${a.disabled ? "unavailable" : ""} ${compact ? "compact" : ""}"><button class="action-button" aria-label="${esc(a.label)}" data-action="${esc(a.id)}" data-focus="action:${esc(a.id)}" ${a.disabled ? `disabled aria-describedby="${aid}"` : ""}>${icon(a.disabled ? "lock" : face.name, `suit-${face.suit}`)}<span class="action-copy"><strong>${esc(a.label)}</strong>${noteOf(a) ? `<em class="action-note">${noteOf(a)}</em>` : ""}<small><span class="action-time">${esc(a.id.startsWith("schedule:run:") || a.id === "calendar:next" ? "Plana bağlı" : duration(a.minutes))}</span><span class="action-cost${tone}">${esc(cost)}</span></small></span></button><button class="forecast-button" data-preview="${esc(a.id)}" aria-label="${esc(a.label)} için sonuç öngörüsü">${icon("info")}</button>${a.disabled ? `<p class="action-reason" id="${aid}">${esc(a.reason || "Şu anda uygun değil.")}</p>` : ""}</article>`;
}
function actionList(category, filter = () => true) {
  // Available moves first; locked ones stay visible with their reason, but last.
  const list = actions.filter((a) => a.category === category && filter(a)).sort((a, b) => Number(a.disabled) - Number(b.disabled));
  return list.length
    ? `<div class="action-grid">${list.map((a) => actionCard(a)).join("")}</div>`
    : '<p class="empty-state">Şu an bu bölümde yeni bir eylem yok. Zaman, konum ve ilişkiler seçenekleri değiştirir.</p>';
}
function renderEvent() {
  if (!state.pendingEvents?.length) return "";
  const first = state.pendingEvents[0],
    event = lookup(EVENTS, first.id);
  const choices = actions.filter(
    (a) => a.category === "event" && a.id.startsWith(`event:${first.id}:`),
  );
  const more = state.pendingEvents.length - 1;
  return `<section class="event-card" aria-label="Bekleyen olay"><h2>${esc(title(event) || "Yeni bir karar")}</h2><p>${esc(event?.description || event?.text || "Şehir sana yeni bir seçenek sunuyor. Devam etmeden önce kararını ver.")}</p><div class="event-choices">${choices.map((a) => actionCard(a, true)).join("")}</div>${more ? `<p class="tiny" data-localized>${say(`Sırada ${more} olay daha var.`, `${more} more to come.`, `Czeka jeszcze ${more}.`)}</p>` : ""}</section>`;
}
function currentHousehold() {
  return state.expansion && expansionUi
    ? cachedView(`household:${getLanguage()}`, () => expansionUi.householdSummary(state, cachedView("expansion", () => expansionUi.getExpansionView(state)), getLanguage()))
    : {housing: state.housing, job: null};
}
const homeDistrict = () => state.expansion && expansionUi ? expansionView().economy.properties.find((p) => p.id === expansionView().economy.home)?.districtId || "" : lookup(HOMES, state.housing.id)?.district || "";
const workDistrict = () => state.expansion?.districts?.job?.districtId || (state.job && lookup(JOBS, state.job.id)?.district) || "";
const playerPortrait = () => portrait(`player:${state.player.name}:${state.player.trait}`, state.player.name);
const skillRow = () => SKILLS.map((k) => { const v = Math.round(state.player.skills[k.id] || 0); return `<li><span>${esc(title(k))}</span><progress max="100" value="${v}" aria-label="${esc(title(k))}"></progress><b>${v}</b></li>`; }).join("");
/** Today at a glance: who you are, what is due and where you are heading. The moves for now lie on the rack. */
function renderDashboard() {
  const summary = currentHousehold(), housing = summary.housing, clock = getClock(state), goal = getGoals(state).find((g) => !g.complete),
    expanded = state.expansion && expansionUi ? cachedView("expansion", () => expansionUi.getExpansionView(state)) : null,
    estateHome = expanded?.economy.properties.find((p) => p.id === expanded.economy.home),
    union = expanded?.family.unions.find((u) => u.status === "married" && (u.first === expanded.family.player.id || u.second === expanded.family.player.id)),
    partner = union && expanded.family.people.find((p) => p.id === (union.first === expanded.family.player.id ? union.second : union.first)),
    home = lookup(HOMES, state.housing.id), household = lifeView.household || state.life?.household;
  const job = summary.job ? { name: summary.job.name, note: summary.jobDescription } : state.job
    ? { name: lookup(JOBS, state.job.id)?.levels?.[state.job.level] || title(lookup(JOBS, state.job.id)), note: state.job.lastWorkDay === clock.day ? "Bugünkü vardiya tamamlandı" : "Vardiya saatlerini Kariyer bölümünde gör" }
    : { name: "İlk fırsatını bul", note: "İlanları incele; aynı semtte başvur." };
  const upcoming = calendarView.entries.filter((e) => ["confirmed", "counter"].includes(e.status) && e.end >= state.time).sort((x, y) => x.start - y.start).slice(0, 3);
  const homeName = expanded ? summary.homeName || estateHome?.name || title(home) || currentPlace() : title(home) || currentPlace();
  const living = expanded ? [partner?.name, ...expanded.family.household.children.map((c) => c.name)].filter(Boolean).join(", ") : household?.memberName || household?.roommate || (household?.memberId ? title(lookup(NPCS, household.memberId)) : "");
  const row = (page, name, strong, note) => `<li><button class="link-row" data-tab="${page}">${icon(name)}<span><strong>${esc(strong)}</strong><small>${note}</small></span></button></li>`;
  return `<header class="section-heading id-card"><span class="portrait-frame">${playerPortrait()}</span><div class="character-summary"><h2 tabindex="-1" id="panel-heading" data-person-name>${esc(expanded?.family.player.name || state.player.name)}</h2><p>${esc(title(lookup(TRAITS, state.player.trait)))} · ${esc(title(lookup(EDUCATIONS, state.player.education)))}${living ? ` · ${esc(living)}` : ""}</p></div></header>
    <section class="daybook"><ul>${row("work", "work", job.name, esc(job.note))}${row(summary.homeName ? "expansion-finance" : "life", "home", homeName, `Kira ${housing.dueDay}. gün · ${money(housing.rent)}${housing.arrears ? " · Gecikmiş ödeme var" : ""}`)}${upcoming.length ? upcoming.map((e) => row("plan", "calendar", e.title || title(lookup(NPCS, e.npcId)), `${Math.floor(e.start / 1440) + 1}. gün · ${esc(clockText(e.start % 1440))} · ${esc(districtName(e.district))}`)).join("") : row("plan", "clock", "Bugünün planını kur", calendarView.nextEvent ? `${esc(calendarView.nextEvent.timeLabel)} · ${esc(calendarView.nextEvent.label)}` : "Takvimde yeni bir plan için yer var.")}</ul></section>
    ${goal ? `<section class="goal-line"><h3 data-localized>${say("Sıradaki hedefin", "Your next goal", "Twój następny cel")}</h3><button class="link-row" data-tab="goals">${icon("goal")}<span><strong>${esc(goal.title)}</strong><small>${number(goal.current)} / ${number(goal.target)}</small></span></button><progress max="${Math.max(1, goal.target)}" value="${Math.max(0, Math.min(goal.current, goal.target))}" aria-label="${esc(goal.title)}"></progress></section>` : ""}
    <section class="skill-lines"><h3 data-localized>${say("Becerilerin", "Your skills", "Twoje umiejętności")}</h3><ul>${skillRow()}</ul><button class="secondary" data-tab="study" data-localized>${say("Kendini geliştir", "Improve yourself", "Rozwijaj się")}</button></section>`;
}

function renderIntentPanel(world) {
  const place = world?.districts.place;
  const canSchedule = !place || DISTRICTS.some(({ id }) => id === place.districtId);
  const npcs = canSchedule ? [...NPCS, ...cachedView("life", () => getLifeView(state)).secondary]
    : world.economy.regions[place.regionId].residents.filter((person) => person.health > 0);
  const filters = { ...intentFilters };
  if (!npcs.some(({ id }) => id === filters.npcId)) filters.npcId = "";
  return renderIntentComposer({
    ...filters, canSchedule, fallbackActions: actions, results: getIntentActions(state, filters),
    npcs, districts: world?.districts.districts ?? DISTRICTS, actionCard,
  });
}
const expansionView = () => cachedView("expansion", () => expansionUi.getExpansionView(state));
/** What the big button does now. Stories and city events stop the clock; it leads there instead of failing. */
function bigMove() {
  const waiting = waitingCount(), next = actions.find((a) => a.id === "calendar:next"), advance = advanceMove(actions, getClock(state).hour);
  const blocked = waiting && (!next || next.disabled) ? waiting : 0;
  return { blocked, advance, id: blocked ? "" : advance?.id || "" };
}
const waitingCount = () => { const open = openDecisions(state, { emergent: emergentView, stories: storyViews, actions }); return open.city + open.stories; };

/** The table: goal, tools and the card of the chosen district lie on top of the living map. */
function renderTable() {
  const view = expansionView(), { place, districts } = view.districts;
  const selected = districts.find((d) => d.id === selectedDistrict) || districts.find((d) => d.id === place.districtId);
  const strip = state.pendingEvents.length ? "" : expansionUi.renderLifePath(view, actions, actionCard, esc, { strip: true, besides: bigMove().id });
  // The strip shows a move only while it is locked; the card then leaves that one out.
  const step = expansionUi.lifePathStep(view, actions).next, exclude = new Set(strip && step?.disabled ? [step.id] : []);
  return `<section class="world-map" data-localized aria-label="${esc(say("Dünya haritası", "World map", "Mapa świata"))}">${strip}${renderTools()}${renderPlace({ view, actions: state.expansion ? actions.map((a) => (/^(district|world|visit|travel)/.test(a.id) ? expansionUi.translateExpansionAction(a, getLanguage()) : a)) : actions, selected, neighborhoodName: (n) => expansionUi.areaLabel(n, getLanguage()), localize: expansionUi.localizeLivingText, actionCard: (a, compact) => actionCard(a, compact, true), exclude, tall: cardTall })}</section>`;
}
/** Older saves keep their three-district city until the player opens the full world. */
function renderClassicBoard() {
  return `${sectionHeader("İstanbul")}<section class="reference" data-localized><h3>${say("Dünyanın tamamını aç", "Open the full world", "Otwórz cały świat")}</h3><p>${say("Mevcut hayatınla üç şehri ve 31 ilçeyi keşfet.", "Explore three cities and 31 districts with your current life.", "Odkrywaj trzy miasta i 31 dzielnic w obecnym życiu.")}</p><button class="primary" data-ui="expand">${say("Dünyayı aç", "Open world", "Otwórz świat")}</button></section>${renderFirstFive(state)}${state.pendingEvents.length ? "" : renderDecisionDesk(decisionView, actions)}${renderCityMap({ state, city: cityView, calendar: calendarView, npcs: NPCS, getLocation: getNpcLocation, selectedDistrict, actions, actionCard, society: societyView, conditions: renderDistrictConditions(lifeView, selectedDistrict) + renderSocietyDistrict(societyView, selectedDistrict, actions) })}${renderToday(calendarView, state, actions)}<button class="secondary" data-tab="search" data-localized>${esc(pageName("search"))}</button><details class="city-news-fold"><summary>Şehrin nabzı ve sana ulaşan haberler</summary>${renderWorldBulletin(livingView)}</details>`;
}

const stats = (rows) => `<dl class="facts">${rows.filter(([, v]) => v !== undefined && v !== null && v !== "").map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>`;
function renderWork() {
  const local = currentHousehold();
  if (local.job) return `${sectionHeader(pageName("work"))}<section class="status-sheet"><h3>${esc(local.job.name)}</h3><p>${esc(local.jobDescription)}</p>${stats([["Vardiya", local.job.shifts]])}<button class="secondary" data-tab="board" data-localized>${say("İş yerine git", "Go to work", "Idź do pracy")}</button></section><div class="action-grid">${actions.filter((a) => ["district:shift", "district:quit"].includes(a.id)).map((a) => actionCard(a)).join("")}</div>`;
  const job = state.job && lookup(JOBS, state.job.id), employer = lifeView.employer, theirs = new Set(employer?.actionIds || []);
  return `${sectionHeader(pageName("work"))}<section class="status-sheet"><h3>${esc(job ? job.levels?.[state.job.level] || title(job) : "İlk fırsatını bul")}</h3><p>${esc(job ? job.description : "Başvuru için ilandaki semtte ve mesai saatlerinde bulun. Eksik becerilerini Gelişim bölümünden tamamlayabilirsin.")}</p>${job ? stats([["Seviye", state.job.level + 1], ["Vardiya", state.job.shifts], ["Performans", Math.round(state.job.performance)], ["Birikmiş maaş", money(state.job.earned)], ["Ödeme günü", `${state.job.payDay}. gün`]]) : ""}</section>${workMoves(job, theirs)}${renderEmployer(lifeView, actions, actionCard, renderCareer(deepView.career))}${employer ? "" : renderCareer(deepView.career)}${deepView.freelance.active || deepView.freelance.completed ? renderFreelance(deepView.freelance) : ""}<details class="reference"><summary>Meslek rehberi · ${JOBS.length} seçenek</summary><div class="reference-grid">${JOBS.map((j) => `<article><h3>${esc(title(j))}</h3><p>${esc(districtName(j.district))}</p><p>${esc(j.description)}</p>${j.wage ? `<p class="tiny">Temel vardiya ücreti: ${money(j.wage)}</p>` : ""}</article>`).join("")}</div></details>`;
}
/** The shift first, leaving last; other vacancies wait behind one line while you have a job. */
function workMoves(job, elsewhere) {
  const order = (id) => (id === "work" ? 0 : /^(resign|career:notice)/.test(id) ? 3 : /^(career|promote)/.test(id) ? 1 : 2);
  const rows = actions.filter((a) => a.category === "work" && !elsewhere.has(a.id)).sort((a, b) => Number(a.disabled) - Number(b.disabled) || order(a.id) - order(b.id));
  const vacancy = (a) => a.id.startsWith("apply:"), grid = (list) => `<div class="action-grid">${list.map((a) => actionCard(a)).join("")}</div>`;
  if (!job || !rows.some(vacancy)) return grid(rows);
  return `${grid(rows.filter((a) => !vacancy(a)))}<details class="reference" data-fold="vacancies"><summary data-localized>${say("Başka iş ilanları", "Other vacancies", "Inne oferty pracy")}</summary>${grid(rows.filter(vacancy))}</details>`;
}
function renderLife() {
  const summary = currentHousehold(), housing = summary.housing, home = lookup(HOMES, state.housing.id);
  return `${sectionHeader(pageName("life"))}<section class="status-sheet"><h3>${esc(summary.homeName || title(home) || "Geçici barınma")}</h3>${summary.homeName ? "" : `<p>${esc(home?.description || "Kalıcı bir eve geçmek için koşulları tamamla.")}</p>`}${stats([["Aylık kira", money(housing.rent)], ["Sonraki ödeme", `${housing.dueDay}. gün`], ["Gecikmiş kira", housing.arrears ? money(housing.arrears) : ""], ["Depozito", money(housing.deposit)]])}${summary.homeName ? `<button class="secondary" data-tab="expansion-finance" data-localized>${esc(pageName("expansion-finance"))}</button>` : ""}</section>${renderNeedsActions()}${renderHousehold(summary.homeName ? {...lifeView, lease: null, household: null} : lifeView, actions, actionCard, householdChoice)}${summary.homeName ? "" : renderLivingEconomy(livingView, "household")}`;
}
function renderNeedsActions() {
  // What is bought lies in the shopping app; who belongs to the family has a page beside this one.
  const all = actions.filter((a) => a.category === "life" && !/^(buy:|household:buy:)/.test(a.id) && !(state.expansion && a.id.startsWith("family:")));
  const everyday = new Set(["cook", "eat", "soup", "snack", "rest", "sleep", "exercise", "medicine", "doctor", "clinic", "flow:care", "wait:15", "wait:60"]);
  const groups = [
    [say("Kendine bak", "Look after yourself", "Zadbaj o siebie"), all.filter((a) => everyday.has(a.id)), ""],
    [say("Evin işleri", "Around the house", "W domu"), all.filter((a) => !everyday.has(a.id)), `<button class="link-row" data-tab="shop" data-localized>${icon("basket")}<span><strong>${esc(pageName("shop"))}</strong><small>${say("Erzak, ilaç ve ev eşyası telefonunda", "Groceries, medicine and furniture, on your phone", "Jedzenie, leki i meble w telefonie")}</small></span></button>`],
  ];
  return groups.map(([name, items, more]) => items.length || more ? `<section class="needs-action-group"><h3 data-localized>${esc(name)}</h3>${items.length ? `<div class="action-grid">${items.sort((a, b) => Number(a.disabled) - Number(b.disabled)).map((a) => actionCard(a)).join("")}</div>` : ""}${more}</section>` : "").join("");
}
const daramcikView = () => cachedView("daramcik", () => getDaramcikView(state));
const counters = (ids) => renderCounters({ view: daramcikView(), actions, esc, ids });
const jailed = () => daramcikView().sections.some((x) => x.id === "icerisi");
/** A part of the wider world inside another page; a life that has not opened it yet has none. */
const widerWorld = (section) => (state.expansion && expansionUi ? renderGenerations(section) : "");
const hereDistrict = () => (state.expansion && expansionUi ? expansionView().districts.place.districtId : state.location);
/** What the phone tells first: being locked up, decisions that stop the clock, answers to give, payments and plans that are near. */
function phoneNotices(waiting) {
  const day = getClock(state).day, when = (d) => (d <= day ? say("Bugün", "Today", "Dzisiaj") : d === day + 1 ? say("Yarın", "Tomorrow", "Jutro") : say(`${d}. gün`, `Day ${d}`, `Dzień ${d}`)), out = [];
  const plans = calendarView.entries.filter((e) => e.end >= state.time).sort((x, y) => x.start - y.start);
  if (jailed()) out.push({ tab: "daramcik", icon: "lock", urgent: true, title: say("İçeridesin", "You are locked up", "Jesteś w areszcie"), note: say("Çıkana kadar günler sayılır", "Until you are out, only the days pass", "Do wyjścia liczą się tylko dni") });
  if (waiting) out.push({ tab: "stories", icon: "story", urgent: true, title: say("Kararın bekleniyor", "Your decision is awaited", "Czekają na twoją decyzję"), note: say(waiting === 1 ? "Bir konu" : `${waiting} konu`, waiting === 1 ? "One matter" : `${waiting} matters`, `Sprawy: ${waiting}`) });
  const body = watchAlert(state);
  if (body) out.push({ tab: "watch", icon: "watch", urgent: true, title: say("Saatin uyarıyor", "Your watch warns you", "Zegarek ostrzega"), note: body });
  const due = moneyForecast().forecast?.find((f) => f.amount < 0 && f.day >= day && f.day <= day + 3);
  if (due) out.push({ tab: "wallet", icon: "bank", title: `${translateText(presentOutcome(due.label))}: ${money(-due.amount)}`, note: when(due.day) });
  for (const e of plans.filter((p) => ["counter", "confirmed"].includes(p.status)))
    out.push({ tab: "plan", icon: "calendar", urgent: e.status === "counter", title: e.title ? translateText(e.title) : title(lookup(NPCS, e.npcId)), note: `${when(Math.floor(e.start / 1440) + 1)} ${clockText(e.start % 1440)}, ${districtName(e.district)}${e.status === "counter" ? `, ${say("cevap bekliyor", "awaits your answer", "czeka na odpowiedź")}` : ""}` });
  return out;
}
const phoneBadges = (waiting) => ({ stories: waiting, plan: calendarView.entries.filter((e) => e.status === "counter" && e.end >= state.time).length });
function renderPeople() {
  // Until someone is chosen, start with a person who is close by.
  selectedNpc ||= (NPCS.find((n) => getNpcLocation(state, n.id) === state.location) || NPCS[0]).id;
  const secondary = lifeView.secondary.find((n) => n.id === selectedNpc);
  if (secondary)
    return `${sectionHeader(pageName("people"))}${contactStrip()}${renderSecondaryProfile(secondary, actions, actionCard, portrait(secondary.id, secondary.name))}${renderSocietyProfile(societyView, selectedNpc, actions)}`;
  const npc = lookup(NPCS, selectedNpc) || NPCS[0];
  selectedNpc = npc.id;
  const deepNpc = deepView.npcs.find((n) => n.id === npc.id);
  const publicNpc = livingView.npcs.find((n) => n.id === npc.id);
  const rel = state.npcs[npc.id],
    loc = getNpcLocation(state, npc.id);
  const appointmentIds = state.appointments.filter((a) => a.npcId === npc.id).map((a) => a.id);
  const roleIds = new Set(lifeView.relationships.find((n) => n.id === npc.id)?.actionIds || []);
  const promiseIds = deepView.promises.filter((p) => p.npcId === npc.id).map((p) => p.id);
  const theirs = actions.filter(
    (a) =>
      a.category === "social" &&
      (roleIds.has(a.id) || a.id.split(":").includes(npc.id) ||
        appointmentIds.some((id) => a.id.split(":").includes(id)) ||
        promiseIds.some((id) => a.id.endsWith(`:${id}`))),
  );
  const community = actions.filter(
    (a) =>
      a.category === "social" &&
      !lifeView.secondary.some((n) => a.npcId === n.id || a.id.split(":").includes(n.id)) &&
      !NPCS.some((n) => a.id.split(":").includes(n.id)) &&
      !state.appointments.some((p) => a.id.split(":").includes(p.id)) &&
      !deepView.promises.some((p) => a.id.endsWith(`:${p.id}`)),
  );
  // Calling and writing come first: this is the phone. The rest needs the two of you in one place.
  const phoneFirst = (a) => (a.id.startsWith("call:") ? 0 : 1);
  const near = loc === state.location, habit = emergentView.habits?.contacts?.find((h) => (h.name || h.label) === title(npc));
  const memories = rel.memories?.length
    ? `<ul>${rel.memories
        .slice(-4)
        .reverse()
        .map((m) => `<li><b>${m.day}. gün</b> ${esc(m.text)}</li>`)
        .join("")}</ul>`
    : "<p>Henüz birlikte bir hikâyeniz yok. İlk adım bir selam olabilir.</p>";
  return `${sectionHeader(pageName("people"))}${contactStrip()}<section class="contact-detail"><div class="profile-head" tabindex="-1"><span class="contact-avatar large">${portrait(npc.id, title(npc))}</span><div><h3>${esc(title(npc))}</h3><p>${esc(npc.role || "Şehir sakini")}</p><p>${near ? `${esc(districtName(loc))} · Aynı semttesiniz` : "Uygun bir zaman için görüşme öner"}</p></div></div>${renderRoles(lifeView, npc.id, state.flags.partner === npc.id ? badge("Birliktesiniz", "positive") : "")}<div class="relationship-stats">${meter("Arkadaşlık", rel.affinity)}${meter("Güven", rel.trust)}${meter("Romantik yakınlık", rel.romance)}</div><button class="secondary" data-schedule-npc="${esc(npc.id)}">Bir zaman öner</button><div class="action-grid">${theirs.sort((a, b) => Number(a.disabled) - Number(b.disabled) || phoneFirst(a) - phoneFirst(b)).map((a) => actionCard(a, true)).join("")}</div><div class="memory-note"><h4 data-localized>${say("Ortak hafızanız", "What you share", "Wasza wspólna pamięć")}</h4>${memories}</div><details class="npc-about" data-fold="npc-about"><summary data-localized>${say("Onu tanı", "Get to know them", "Poznaj tę osobę")}</summary><p>${esc(npc.description)}</p>${renderPublicNpc(publicNpc, deepNpc, lifeView.relationships.find((n) => n.id === npc.id), habit)}</details>${renderSocietyProfile(societyView, npc.id, actions)}</section>${community.length ? `<section class="reference"><h3>Mahalleye katıl</h3><div class="action-grid">${community.map((a) => actionCard(a)).join("")}</div></section>` : ""}${renderNetwork(livingView.npcs, state, selectedNpc)}`;
}
/** Everyone you know as one row of faces; those in the same district come first. */
function contactStrip() {
  const near = (id) => getNpcLocation(state, id) === state.location;
  const face = (id, name, note, picture) => `<button class="contact${selectedNpc === id ? " active" : ""}" data-npc="${esc(id)}" aria-pressed="${selectedNpc === id}"><span class="contact-avatar">${picture}</span><strong>${esc(name)}</strong><small>${esc(note)}</small></button>`;
  const known = [...NPCS].sort((a, b) => Number(near(b.id)) - Number(near(a.id)) || state.npcs[b.id].affinity - state.npcs[a.id].affinity);
  return `<div class="contact-list" aria-label="Kişiler">${known.map((n) => face(n.id, title(n), near(n.id) ? "Çevrende" : `${Math.round(state.npcs[n.id].affinity)} / 100`, portrait(n.id, title(n)))).join("")}${(lifeView.secondary || []).map((n) => face(n.id, n.name, n.role, portrait(n.id, n.name))).join("")}</div>`;
}
function renderStudy() {
  const course = state.course && lookup(COURSES, state.course.id);
  return `${sectionHeader(pageName("study"))}<section class="skill-lines"><ul>${skillRow()}</ul></section>${course ? `<section class="status-sheet"><h3>${esc(title(course))}</h3><p>${state.course.sessions} ders tamamlandı. ${esc(course.description)}</p></section>` : ""}${actionList("education")}${renderHabits(emergentView)}`;
}
function moneyForecast() {
  const summary = currentHousehold(), finance = deepView.finance;
  return summary.forecast ? {...finance, forecast: [...finance.forecast.filter(f => !(f.label === "Kira" && state.expansion.economy.home)), ...summary.forecast].sort((a,b) => a.day-b.day)} : finance;
}
function renderWallet() {
  const finance = moneyForecast();
  return `${sectionHeader(pageName("wallet"))}<div class="balance-grid"><article><span>Nakit</span><strong>${money(state.cash)}</strong></article><article><span>Banka</span><strong>${money(state.bank)}</strong></article><article class="debt"><span>Kredi borcu</span><strong>${money(state.debt)}</strong></article></div>${renderFinance(finance)}${financeMoves()}<details class="ledger"><summary>Hesap hareketleri</summary>${
    state.transactions.length
      ? `<div class="transaction-list">${state.transactions
          .slice(-30)
          .reverse()
          .map(
            (t) =>
              `<div><span><strong>${esc(presentOutcome(t.label))}</strong><small>${t.day}. gün · ${esc(t.account === "bank" ? "Banka" : t.account === "cash" ? "Nakit" : t.account === "debt" ? "Borç" : t.account === "arrears" ? "Gecikmiş kira" : t.account === "business" ? "İşletme kasası" : t.account === "household" ? "Ortak ev / emanet hesap" : "Hesap")}</small></span><b class="${t.amount >= 0 ? "income" : "expense"}">${t.amount > 0 ? "+" : ""}${money(t.amount)}</b></div>`,
          )
          .join("")}</div>`
      : '<p class="empty-state">İlk hesap hareketin burada görünecek.</p>'
  }</details>`;
}
/** Money moves by purpose; the everyday ones are open, the rest one tap away. */
function financeMoves() {
  const own = actions.filter((a) => a.category === "finance").sort((a, b) => Number(a.disabled) - Number(b.disabled));
  const groups = [
    [say("Nakit ve banka", "Cash and bank", "Gotówka i bank"), /^(withdraw|deposit):/, true],
    [say("Borç", "Debt", "Dług"), /^(repay|loan|borrow|finance:debt|debt|deep:debt)/, false],
    [say("Ödeme ve güvence", "Payments and safety", "Płatności i zabezpieczenie"), /./, false],
  ];
  const used = new Set();
  return groups.map(([name, test, open]) => {
    const rows = own.filter((a) => !used.has(a.id) && test.test(a.id));
    rows.forEach((a) => used.add(a.id));
    return rows.length ? `<details class="move-group" ${open ? "open" : ""}><summary data-localized>${esc(name)}</summary><div class="action-grid">${rows.map((a) => actionCard(a)).join("")}</div></details>` : "";
  }).join("");
}
function renderBag() {
  const inventory = Object.entries(state.inventory).filter(([, count]) => count > 0);
  return `${sectionHeader(pageName("bag"))}<div class="inventory-grid">${
    inventory
      .map(([id, count]) => {
        const item = lookup(ITEMS, id);
        // The phone is used, not consumed: its card opens it.
        const use = id === "phone" ? `<button class="secondary" data-tab="phone" data-localized>${say("Telefonu aç", "Open the phone", "Otwórz telefon")}</button>` : "";
        return `<article class="inventory-card">${icon({ groceries: "basket", snack: "food", medicine: "health", book: "book", gift: "gift", phone: "mobile" }[id] || "bag")}<h3>${esc(title(item) || id)} <span class="badge">× ${count}</span></h3><p>${esc(item?.description || "Envanterindeki eşya.")}</p>${use}${actions
          .filter(
            (a) =>
              a.category === "life" &&
              a.id === { groceries: "cook", snack: "snack", medicine: "medicine" }[id],
          )
          .map(inWords)
          .map(
            (a) =>
              `<button class="secondary" data-action="${esc(a.id)}" ${a.disabled ? "disabled" : ""}>${esc(a.label)}</button>${a.disabled ? `<p class="tiny">${esc(a.reason)}</p>` : ""}`,
          )
          .join("")}</article>`;
      })
      .join("") ||
    `<p class="empty-state" data-localized>${say("Çantan boş. İhtiyaçlarını telefonundaki Alışveriş uygulamasından alabilirsin.", "Your bag is empty. The Shopping app on your phone has what you need.", "Torba jest pusta. Potrzebne rzeczy kupisz w aplikacji Zakupy.")}</p>`
  }<article class="inventory-card" data-localized>${icon("watch")}<h3>${say("Akıllı saat", "Smart watch", "Inteligentny zegarek")}</h3><p>${say("Bileğinde. Nabzını, uykunu ve sağlığını izler.", "On your wrist. It follows your pulse, sleep and health.", "Na nadgarstku. Śledzi tętno, sen i zdrowie.")}</p><button class="secondary" data-tab="watch">${say("Saate bak", "Look at the watch", "Spójrz na zegarek")}</button></article></div>${counters(["canta"])}<h3>Belge dosyan</h3><div class="documents">${state.documents.map((d) => `<details class="document"><summary><span><strong>${esc(d.title)}</strong><small>${d.day}. gün · Kişisel arşiv</small></span></summary><p>${esc(d.text)}</p></details>`).join("") || '<p class="empty-state">Sözleşme ve sertifikaların burada saklanacak.</p>'}</div>`;
}
function renderGoals() {
  const guide = state.expansion && expansionUi ? expansionUi.renderLifePath(
    cachedView("expansion", () => expansionUi.getExpansionView(state)), actions, actionCard, esc,
  ) : "";
  return `${sectionHeader(pageName("goals"))}${guide}<div class="goal-grid">${getGoals(
    state,
  )
    .map(
      (g) =>
        `<article class="goal-card ${g.complete ? "complete" : ""}">${icon(g.complete ? "check" : "goal")}<h3>${esc(g.title)}</h3><p>${esc(g.description)}</p><progress value="${Math.max(0, Math.min(g.current, g.target))}" max="${Math.max(1, g.target)}" aria-label="${esc(g.title)}"></progress><div class="goal-progress">${g.complete ? "Tamamlandı" : `${number(g.current)} / ${number(g.target)}`}</div></article>`,
    )
    .join(
      "",
    )}</div><h3>Kazandığın izler</h3><div class="achievement-list">${state.achievements.length ? state.achievements.map((a) => badge(getGoals(state).find((g) => g.id === a)?.title || achievementNames[a] || a, "positive")).join("") : '<p class="muted">Tamamladığın yaşam hedefleri burada birikecek.</p>'}</div>`;
}
function appointmentOptions() {
  const { kind, npcId, subjectId, day, venue, duration, repeat } = appointmentDraft;
  const options = getAppointmentOptions(state, {
    kind,
    npcId,
    subjectId,
    day,
    venue,
    duration,
    repeat,
    ...(editingEntry ? { ignoreId: editingEntry } : {}),
  });
  return { ...options, slots: options.slots.map(slot => slot.reason ? { ...slot, reason: presentOutcome(slot.reason) } : slot) };
}
function normalizeAppointmentDraft() {
  const day = getClock(state).day;
  appointmentDraft ||= {
    kind: "meeting",
    npcId: NPCS.some((n) => n.id === selectedNpc) ? selectedNpc : NPCS[0].id,
    subjectId: "",
    day: calendarDay || day,
    minute: Math.min(1320, Math.ceil(((state.time % 1440) + 60) / 30) * 30),
    venue: "",
    duration: 60,
    repeat: "none",
  };
  const draft = appointmentDraft;
  draft.day = Math.max(day, Math.min(day + 14, draft.day));
  const subjects = calendarView.subjects.filter((x) => x.kind === draft.kind);
  if (draft.kind !== "meeting" && !subjects.some((x) => x.id === draft.subjectId))
    draft.subjectId = subjects[0]?.id || "";
  if (draft.kind === "meeting") {
    draft.subjectId = "";
    if (!NPCS.some((n) => n.id === draft.npcId)) draft.npcId = NPCS[0].id;
  } else draft.npcId = "";
  const subject = subjects.find((x) => x.id === draft.subjectId);
  if (subject?.duration) draft.duration = subject.duration;
  if (["meeting", "personal"].includes(draft.kind)) draft.duration = Math.min(120, draft.duration);
  if (!["personal", "class", "shift"].includes(draft.kind)) draft.repeat = "none";
  const configured = appointmentOptions();
  const venueKind = {
    meeting: "meeting",
    interview: "work",
    shift: "work",
    class: "class",
    personal: "personal",
  }[draft.kind];
  const availableVenues = configured.venues.filter(
    (v) => v.kind === venueKind && (!subject?.district || v.district === subject.district),
  );
  if (!availableVenues.some((v) => v.id === draft.venue))
    draft.venue =
      availableVenues.find((v) => v.district === (subject?.district || state.location))?.id ||
      availableVenues[0]?.id ||
      "";
  const result = appointmentOptions();
  if (!result.slots.some((x) => x.minute === draft.minute))
    draft.minute = (result.slots.find((x) => x.available) || result.slots[0])?.minute ?? 600;
  return { ...result, venues: availableVenues };
}
function renderPlan() {
  const slotOptions = normalizeAppointmentDraft();
  const recovery = renderRoutineRecovery(decisionView, actions);
  const planning = renderPlanning({ ...deepView.schedule, promises: deepView.promises }, actions) + renderPaymentConsent(actions, state.deep.finance.debtPlan);
  const proposal = proposalOpen || editingEntry ? renderProposal({ view: calendarView, draft: appointmentDraft, slots: slotOptions, editing: editingEntry, npcs: NPCS }) : "";
  return `${sectionHeader(pageName("plan"))}${renderCalendar({ view: calendarView, state, actions, mode: calendarMode, stories: storyViews, proposal })}${renderPolicies(emergentView, actions, { actionCard, recovery, planning })}`;
}

let projectType = "qualification",
  projectAction = "";
function renderProjectPanel() {
  return `${sectionHeader(pageName("projects"), "Bütçeni ve hedef gününü seç. İlerlemen gerçek derslerden, işlerden, ilişkilerden ve taşınmalardan doğar.")}${renderProjects(livingView, actions, actionCard, projectType, projectAction)}`;
}

function renderEnterprise() {
  if (state.expansion?.economy?.business?.sector) return expansionUi.renderSectorBusiness(cachedView("expansion", () => expansionUi.getExpansionView(state)), actions, actionCard, esc, money, getLanguage());
  return `${sectionHeader(pageName("enterprise"))}${deepView.freelance.active ? renderFreelance(deepView.freelance) : ""}${deepView.business ? renderLivingEconomy(livingView, "enterprise") : ""}${renderBusiness(deepView.business, actions, actionCard)}`;
}
function renderStories() {
  return `${sectionHeader(pageName("stories"))}${renderSocietyOffers(societyView, actions)}${renderSystemicEvents(emergentView, actions, actionCard)}${renderStoryCards(storyViews, actions, actionCard)}${renderSystemicEvents(emergentView, actions, actionCard, { elsewhere: true })}${widerWorld("stories")}`;
}
/** The newest rows of a long record; the older ones wait behind one line. */
function newest(rows, keep, key, wrap = (list) => list.join("")) {
  if (rows.length <= keep + 2) return wrap(rows);
  return `${wrap(rows.slice(0, keep))}<details class="older" data-fold="${key}"><summary data-localized>${say("Daha eskiler", "Older entries", "Starsze wpisy")} <b class="count">${rows.length - keep}</b></summary>${wrap(rows.slice(keep))}</details>`;
}
function renderLog() {
  const story = state.history.slice(-80).reverse().map((h) => `<li><span>${h.day}. gün <b>${esc(clockText(h.time))}</b></span><p>${esc(h.text)}</p></li>`);
  const news = state.world.news.slice(-15).reverse().map((n) => `<article class="news-item"><small>${n.day}. gün</small><p>${esc(n.text)}</p></article>`);
  return `${sectionHeader(pageName("log"))}<div class="journal-grid"><section><h3>Senin hikâyen</h3>${newest(story, 8, "older-story", (rows) => `<ol class="journal-list">${rows.join("")}</ol>`)}</section><section class="news-column"><h3>İstanbul'dan notlar</h3>${
    news.length ? newest(news, 4, "older-news") : '<p class="muted">Şehirde yeni bir gelişme olduğunda burada görünecek.</p>'
  }</section></div>${renderSocietyChronology(societyView, actions)}${renderCausalHistory(emergentView)}${widerWorld("log")}`;
}
const vitals = () => pulseOf(state, { hour: getClock(state).hour, last: recentMoves.at(-1) });
const renderWatchPage = () => renderWatch({
  state, clock: getClock(state), vitals: vitals(), slept: state.flags.lastSleepDay, illness: state.expansion && expansionUi ? expansionView().institutions.illness : null,
  blood: daramcikView().sections.find((x) => x.id === "canta")?.sub || daramcikView().sections[0].sub, next: calendarView.nextEvent ? `${translateText(calendarView.nextEvent.timeLabel)} ${translateText(presentOutcome(calendarView.nextEvent.label))}` : "",
  moves: careMoves(state, actions).map(inWords), home: "life", still: scene.prefs.motion === "still",
});
const pageHeader = () => sectionHeader(pageName(tab));
/** Counters that open late, or to grown-ups only, say so themselves; an empty page never stays silent. */
const nothingHere = () => `<p class="empty-state" data-localized>${say("Burada şimdilik sana açık bir şey yok.", "Nothing here is open to you for now.", "Na razie nic tu dla ciebie nie ma.")}</p>`;
const renderInvest = () => `${pageHeader()}<section class="daramcik-group">${counters(["sarraf", "borsa"]) || nothingHere()}</section>`;
const renderGamble = () => `${pageHeader()}<section class="daramcik-group">${counters(["kumar", "ganyan"]) || nothingHere()}</section>`;
const renderNight = () => `${pageHeader()}<section class="daramcik-group"><h3>Gece ve yeraltı · 18+</h3>${counters(["gece", "torbaci", "silah", "suc", "av"]) || nothingHere()}</section>${widerWorld("night")}`;
const renderNeighborhood = () => `${pageHeader()}<section class="daramcik-group">${counters(["komsu", "rihtim", "saha", "hamam", "kedi", "ibadet"])}</section>${renderFeed(daramcikView(), esc)}`;
/** What the papers of e-Vatandaş are read from, in the player's language. */
function paperFacts() {
  const wide = state.expansion && expansionUi ? expansionView() : null, summary = currentHousehold(), job = state.job && lookup(JOBS, state.job.id), estate = wide?.economy?.properties;
  return {
    money, age: wide?.family.player.age, partner: wide?.family.household.partner, familyArrears: wide?.family.household.arrears, city: wide ? ({ istanbul: "İstanbul", ankara: "Ankara", izmir: "İzmir" })[wide.world.region] || "" : "İstanbul",
    job: summary.job ? translateText(summary.job.name) : job ? translateText(job.levels?.[state.job.level] || title(job)) : "", education: translateText(title(lookup(EDUCATIONS, state.player.education))),
    certificates: state.documents.filter((d) => d.id.startsWith("certificate-")).length, home: translateText(summary.homeName || estate?.find((p) => p.id === wide.economy.home)?.name || title(lookup(HOMES, state.housing.id)) || currentPlace()),
    deeds: estate?.filter((p) => p.ownership === "household").length || 0, record: state.daramcik?.law?.sabika || 0,
  };
}
const renderCivic = () => renderCitizen({ state, now: paperFacts(), actions, card: actionCard, header: pageHeader(), offices: `${widerWorld("civic")}<section class="daramcik-group"><h3>Kurumlar ve hukuk</h3>${counters(["muhtar", "daire", "karakol", "avukat"])}</section>` });
const renderSearch = () => `${pageHeader()}${renderIntentPanel(state.expansion && expansionUi ? expansionView() : undefined)}`;
// Resolver states are immutable. Reuse public views during menu/selection changes only.
let viewState = null,
  viewCache = new Map();
function cachedView(key, factory) {
  if (viewState !== state) {
    viewState = state;
    viewCache = new Map();
  }
  if (!viewCache.has(key)) viewCache.set(key, factory());
  return viewCache.get(key);
}
function renderGame() {
  const cityBoard = tab === "board" && !(state.expansion && expansionUi), table = tab === "board" && !cityBoard;
  actions = cachedView("actions", () => getActions(state));
  if (cityBoard || ["plan", "people", "stories", "log"].includes(tab))
    societyView = cachedView("society", () => getSocietyView(state));
  if (cityBoard || tab === "plan")
    decisionView = cachedView("decision", () =>
      getDecisionView(state, { actions, society: societyView }),
    );
  storyViews = cachedView("stories", () => getStoryView(state));
  emergentView = cachedView("emergent", () => getEmergentView(state));
  if (["phone", "plan", "enterprise", "work", "people", "wallet"].includes(tab))
    deepView = cachedView("deep", () => getDeepView(state));
  if (cityBoard || ["projects", "enterprise", "life", "people"].includes(tab))
    livingView = cachedView("living", () => getLivingView(state));
  if (cityBoard || ["dashboard", "life", "people", "work"].includes(tab))
    lifeView = cachedView("life", () => getLifeView(state));
  if (cityBoard) cityView = cachedView("city", () => getCityView(state));
  calendarDay = Math.max(getClock(state).day, calendarDay || getClock(state).day);
  calendarView = cachedView(`calendar:${calendarDay}`, () =>
    getCalendarView(state, { day: calendarDay }),
  );
  calendarDay = calendarView.day;
  const clock = getClock(state),
    panels = {
      dashboard: renderDashboard,
      board: table ? renderTable : renderClassicBoard,
      plan: renderPlan,
      projects: renderProjectPanel,
      enterprise: renderEnterprise,
      stories: renderStories,
      work: renderWork,
      life: renderLife,
      phone: () => renderPhoneHome({ notices: phoneNotices(waiting), badges }),
      watch: renderWatchPage,
      rides: () => renderRides({ actions, card: actionCard, header: pageHeader(), counters, here: hereDistrict() }),
      shop: () => renderShop({ actions, card: actionCard, header: pageHeader(), counters }),
      invest: renderInvest,
      gamble: renderGamble,
      night: renderNight,
      civic: renderCivic,
      search: renderSearch,
      daramcik: renderNeighborhood,
      expansion: renderGenerations,
      "expansion-world": renderGenerations,
      "expansion-finance": renderGenerations,
      people: renderPeople,
      study: renderStudy,
      wallet: renderWallet,
      bag: renderBag,
      goals: renderGoals,
      log: renderLog,
    };
  const event = renderEvent(), hour = clock.hour, waiting = waitingCount(), badges = phoneBadges(waiting), onPhone = areaOf(tab) === "phone", onWrist = tab === "watch";
  const outcome = lastOutcome && { ...lastOutcome, message: presentOutcome(lastOutcome.message) };
  // The goal's own move is marked on the rack until its first objective is done.
  const path = state.expansion && expansionUi ? expansionView().lifePath : null, step = path && !path.completed ? expansionUi.lifePathStep(expansionView(), actions).next : null, goal = step && !step.disabled ? step.id : "";
  const shown = (a) => (a && state.expansion && expansionUi ? expansionUi.translateExpansionAction(a, getLanguage()) : a);
  const { blocked, advance } = bigMove();
  const rack = event ? "" : renderRack({ state, hour, goal, home: homeDistrict(), work: workDistrict(), waiting: blocked, moves: suggestMoves(state, actions, { hour, goal, home: homeDistrict(), recent: recentMoves, besides: bigMove().id }).map(shown), advance: shown(advance) });
  const page = panels[tab](), quiet = tab === "stories" || tab === "phone" || onWrist || event;
  const main = table
    ? `<main id="main" class="play-main is-open">${page}${event}</main>`
    : `<main id="main" class="play-main sheet${onPhone ? " is-phone" : onWrist ? " is-watch" : ""}">${onPhone || onWrist ? renderPhoneBar(tab, clock) : `<div class="sheet-bar">${renderPages(tab)}<button class="icon-button sheet-close" data-tab="board" data-localized aria-label="${say("Haritaya dön", "Back to the map", "Wróć do mapy")}">${icon("close")}</button></div>`}<div class="sheet-body" data-page="${esc(tab)}">${event}${quiet ? "" : renderWaiting(waiting)}${page}</div></main>`;
  app.innerHTML = `<div class="game-shell edition-four edition-five ${table ? "is-table" : "is-sheet"}${event ? " has-event" : ""}">${renderHud({ state, clock, pulse: vitals().pulse, embedded, languageControl: languageControl(), saveStatus })}${main}<footer class="tray">${renderOutcome(outcome)}${rack}${renderNav(tab, { phone: badges.stories + badges.plan })}<p class="save-state sr-only" role="status">${esc(saveStatus || "Her hamleden sonra otomatik kayıt")}</p></footer></div>`;
}
/** Locked moves step back into one closed line, so a page opens with what can be done now. */
function foldLocked(root) {
  let index = 0;
  for (const grid of root.querySelectorAll(".action-grid")) {
    const locked = [...grid.children].filter((el) => el.classList.contains("unavailable"));
    index++;
    if (!locked.length || (locked.length === 1 && grid.children.length < 4)) continue;
    const fold = document.createElement("details"), head = document.createElement("summary"), inner = document.createElement("div");
    fold.className = "locked-moves"; fold.dataset.fold = `locked:${tab}:${index}`; inner.className = "locked-list";
    head.dataset.localized = ""; head.innerHTML = `${icon("lock")}${say("Şu an yapılamayanlar", "Not possible right now", "Teraz niemożliwe")} <b class="count">${locked.length}</b>`;
    inner.append(...locked); fold.append(head, inner); grid.append(fold);
  }
}
const openFolds = new Set();
document.addEventListener("toggle", (event) => {
  const key = event.target?.dataset?.fold;
  if (!key) return;
  if (event.target.open) openFolds.add(key);
  else openFolds.delete(key);
}, true);

// ---- The living map behind the interface ----
const scene = createScene({
  stage: $("#stage"),
  onSelect(id) {
    if (busy) return;
    if (!state) return chooseStart(id);
    if (id === selectedDistrict && tab === "board") return;
    selectedDistrict = id;
    render();
  },
});
function chooseStart(id) {
  const form = $("#create-form"), city = cityOf(id);
  if (!form) return;
  form.elements.startCity.value = city;
  showCityDistricts(form, city);
  form.elements.startingDistrict.value = id;
  updateScene();
}
function showCityDistricts(form, city) {
  const select = form.elements.startingDistrict;
  for (const choice of select.options) choice.hidden = choice.disabled = choice.dataset.city !== city;
  if (select.selectedOptions[0]?.disabled !== false) select.value = [...select.options].find((choice) => !choice.disabled).value;
}
/** What the table may know: only things this page already shows. */
function updateScene() {
  const language = getLanguage();
  if (!state) {
    const id = $("#create-form")?.elements.startingDistrict.value || "kadikoy";
    scene.show({ city: cityOf(id), here: id, selected: id, minute: 1150, day: 0, month: 4, weather: "Açık", language });
  } else {
    const clock = getClock(state), here = state.expansion && expansionUi ? expansionView().districts.place.districtId : state.location;
    const chosen = cityOf(selectedDistrict) ? selectedDistrict : here, city = cityOf(chosen), route = chosen !== here && city === cityOf(here) ? [here, chosen] : [];
    const plans = (calendarView?.entries || []).filter((e) => e.status === "confirmed" && e.end > state.time && e.start < state.time + 1440).map((e) => ({ district: e.district, icon: icon("calendar") }));
    scene.show({ city, here: cityOf(here) === city ? here : "", selected: chosen, route, minute: state.time % 1440, day: Math.floor(state.time / 1440), month: monthOf(clock), weather: state.world.weather, marks: plans.filter((m, i) => plans.findIndex((n) => n.district === m.district) === i), portrait: playerPortrait(), language });
  }
  requestAnimationFrame(measureScene);
}
/** Tells the table which part of the screen is free, so places are never framed behind a panel. */
/** Measures the three tiles: a word that would have to break is set in a narrower cut instead, twice if needed. */
function fitTiles() {
  let titles = [...app.querySelectorAll(".now-action strong")];
  // scrollWidth is rounded, and a word four tenths of a pixel too wide breaks all the same.
  const words = document.createRange(), spills = (el) => { words.selectNodeContents(el); const room = el.getBoundingClientRect().width + 0.02; return [...words.getClientRects()].some((line) => line.width > room); };
  for (const el of titles) { el.classList.remove("is-long", "is-longest"); el.style.overflowWrap = "normal"; }
  for (const cut of ["is-long", "is-longest"]) {
    titles = titles.filter(spills);
    for (const el of titles) el.classList.add(cut);
  }
  for (const el of app.querySelectorAll(".now-action strong")) el.style.overflowWrap = "";
}
function measureScene() {
  if (state) fitTiles();
  else creationUi?.fitStart();
  const w = window.innerWidth, h = window.innerHeight, box = (el) => (el?.getClientRects().length ? el.getBoundingClientRect() : null);
  const wide = w >= 960, frame = { top: 0, right: 0, bottom: 0, left: 0, covered: [] };
  const hud = box($(".topbar")), tray = box($(".tray")), sheet = box($(".sheet, .creation")), event = box($(".is-open > .event-card")), strip = box($(".is-strip")), tools = box($(".table-tools"));
  // On an upright phone the card ends below the buttons of the map and scrolls inside, so nothing lies half under it.
  // Opened on a short one it takes the whole map area, and the buttons step back (table.css).
  const place = $(".place-card"), whole = h <= 800 && place?.classList.contains("is-tall");
  place?.style.setProperty("max-height", !wide && h > w && !whole && tray && tools ? `${Math.max(120, tray.top - tools.bottom - 16)}px` : "");
  const card = box(place);
  if (hud) frame.top = hud.bottom;
  if (tray) frame.bottom = h - tray.top;
  if (wide) {
    const left = sheet || card;
    if (left && left.left < w / 2) frame.left = left.right;
    if (tools) frame.covered.push([tools.left, tools.top, tools.right, tools.bottom]);
  } else if (state) {
    if (strip) frame.top = Math.max(frame.top, strip.bottom);
    // Held sideways, the card lies beside the free part of the map instead of below it: the larger part counts.
    const low = event || card;
    if (low && (w - low.right) * (h - frame.bottom - frame.top) > w * (low.top - frame.top)) frame.left = low.right;
    else if (low) frame.bottom = Math.max(frame.bottom, h - low.top);
    const slip = box($(".outcome-strip"));
    if (slip && tray && slip.bottom < tray.top) frame.bottom = h - slip.top;
    // The map starts below its buttons; where that leaves too little height, it lies to the left of them.
    if (tools && tools.height < tools.width && h - frame.bottom - tools.bottom >= 130) frame.top = tools.bottom;
    else if (tools) frame.right = w - tools.left;
  } else {
    const story = box($(".start-story"));
    if (story) frame.top = story.bottom - 14;
    if (sheet && sheet.left > w * 0.3) frame.right = w - sheet.left;
    // Even on the shortest phone the chosen district stays in the gap between title and form.
    else if (sheet) frame.bottom = Math.min(h - sheet.top, h - frame.top - 44);
  }
  // On a phone a page covers the whole table: nothing to draw until it closes.
  scene.pause(Boolean(state) && !wide && Boolean($(".sheet")));
  if (h - frame.top - frame.bottom > 40 && w - frame.left - frame.right > 40) scene.insets(frame);
}
addEventListener("resize", () => requestAnimationFrame(measureScene));

let shownPage = "";
function render({ focus = null } = {}) {
  const active = document.activeElement;
  const focusKey = focus || active?.dataset?.focus;
  const page = state ? tab : "start", keep = page === shownPage ? { sheet: $(".sheet-body")?.scrollTop || 0, card: $(".place-card")?.scrollTop || 0, pages: $(".sheet-bar .section-nav")?.scrollLeft || 0 } : { sheet: 0, card: 0, pages: $(".sheet-bar .section-nav")?.scrollLeft || 0 };
  if (state) renderGame();
  else renderStart();
  markOriginalRecords(app);
  localizeTree(app);
  if (state) foldLocked(app);
  for (const fold of app.querySelectorAll("details[data-fold]")) if (openFolds.has(fold.dataset.fold)) fold.open = true;
  shownPage = page;
  if (focusKey) {
    const target = [...app.querySelectorAll("[data-focus]")].find(
      (el) => el.dataset.focus === focusKey && !el.disabled,
    );
    (target || $("#panel-heading"))?.focus({ preventScroll: true });
  }
  const body = $(".sheet-body"), card = $(".place-card"), pages = $(".sheet-bar .section-nav");
  if (body) body.scrollTop = keep.sheet;
  if (card) card.scrollTop = card.dataset.place === selectedDistrict ? keep.card : 0;
  if (pages) {
    pages.scrollLeft = keep.pages;
    const on = pages.querySelector('[aria-current="page"]');
    // The strip fades out at its right edge; the open page must not lie under the fade.
    if (on && (on.offsetLeft < pages.scrollLeft || on.offsetLeft + on.offsetWidth > pages.scrollLeft + pages.clientWidth - 30)) pages.scrollLeft = on.offsetLeft - 24;
  }
  updateScene();
}
async function commit(id, payload) {
  if (!state || busy) return;
  busy = true;
  let completion = { id, ok: false, saved: false, conflict: false };
  try {
    const before = state,
      result = resolveAction(state, id, payload);
    if (!result.ok) {
      announce(result.message, true);
      return result;
    }
    state = result.state;
    recentMoves = [...recentMoves, id].slice(-8);
    if (id === "calendar:propose" || id.startsWith("calendar:reschedule:")) {
      const entry = state.calendar.entries.at(-1);
      if (entry) calendarDay = Math.floor(entry.start / 1440) + 1;
      editingEntry = "";
      proposalOpen = false;
    }
    // The slip does not repeat the question and the answer just given; it tells what the die made of them.
    lastOutcome = { message: result.message.replace(/^.+?\. (?=Zar \d)/, ""), parts: changesOf(before, state) };
    // Resolve and draw while the browser acquires the cross-tab lock. The UI
    // remains busy, and only the verified write may announce a saved state.
    const saving = saveCurrent(state);
    saveStatus = "Kaydediliyor…";
    if (state.expansion && /^(district:travel:|travel:|world:move:)/.test(id)) selectedDistrict = expansionUi.getExpansionView(state).districts.place.districtId;
    else if (state.location !== before.location) selectedDistrict = state.location;
    render({ focus: `action:${id}` });
    if (id === "calendar:propose" || id.startsWith("calendar:reschedule:")) $(".calendar-board")?.scrollIntoView({ block: "start" });
    const saved = await saving;
    saveStatus =
      saved.message || (saved.ok ? "Otomatik kaydedildi" : "Kayıt yapılamadı; dosyaya indir.");
    updateSaveStatus();
    completion = { id, ok: saved.ok, saved: saved.ok, conflict: saved.conflict === true };
    announce(saved.ok ? result.message : saved.message, !saved.ok, saved.ok);
    return { ...result, ...completion };
  } catch (error) {
    announce(`Hamle tamamlanamadı: ${error.message}`, true);
  } finally {
    busy = false;
    window.dispatchEvent(new CustomEvent("boardworld:action-complete", { detail: completion }));
  }
}
function showLocalizedDialog() {
  markOriginalRecords(dialog);
  localizeTree(dialog);
  if (!dialog.open) dialog.showModal();
}
/** Row of choices for the map; the current one is pressed. */
function tableChoice(key, name, choices) {
  const now = scene.prefs[key];
  return `<div class="setting"><span id="set-${key}">${esc(name)}</span><div class="segmented" role="group" aria-labelledby="set-${key}">${choices.map(([value, label]) => `<button data-ui="table:${key}:${value}" aria-pressed="${now === value}">${esc(label)}</button>`).join("")}</div></div>`;
}
const mapCredit = () => `<p class="tiny map-credit">${say("Harita verisi", "Map data", "Dane mapy")} © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> ${say("katkıcıları", "contributors", "współtwórcy")}</p>`;
function openDialog(kind) {
  const auto = say("Otomatik", "Auto", "Auto");
  const content = {
    character: state
      ? `<h2 id="dialog-title" data-person-name>${esc(state.player.name)}</h2><p>${esc(title(lookup(TRAITS, state.player.trait)))} · ${esc(title(lookup(EDUCATIONS, state.player.education)))}</p><div class="life-metrics">${SKILLS.map((s) => `<div><span>${esc(title(s))}</span><strong>${Math.round(state.player.skills[s.id])} / 100</strong></div>`).join("")}</div><p class="tiny">${esc(title(lookup(HOMES, state.housing.id)))} · ${esc(currentPlace())}</p>`
      : "",
    menu: `<div data-localized><h2 id="dialog-title">${say("Menü", "Menu", "Menu")}</h2><div class="menu-actions"><button class="menu-row" data-ui="save">${icon("save")}${say("Şimdi kaydet", "Save now", "Zapisz teraz")}</button><button class="menu-row" data-ui="export">${icon("download")}${say("Kayıt dosyasını indir", "Download save file", "Pobierz plik zapisu")}</button><button class="menu-row" data-ui="import">${icon("upload")}${say("Kayıt dosyası yükle", "Load a save file", "Wczytaj plik zapisu")}</button><button class="menu-row" data-ui="character">${icon("person")}${say("Karakter kartın", "Your character", "Twoja postać")}</button><button class="menu-row" data-ui="help">${icon("info")}${say("Nasıl oynanır?", "How to play", "Jak grać?")}</button></div>${embedded ? "" : `<div class="setting"><span>${say("Dil", "Language", "Język")}</span><div class="segmented" role="group" aria-label="${say("Dil", "Language", "Język")}">${[["tr", "Türkçe"], ["en", "English"], ["pl", "Polski"]].map(([id, name]) => `<button data-ui="language:${id}" lang="${id}" aria-pressed="${getLanguage() === id}">${name}</button>`).join("")}</div></div>`}
      <h3>${say("Harita", "Map", "Mapa")}</h3>${tableChoice("map", say("Görünüm", "View", "Widok"), [["auto", auto], ["3d", say("3 boyutlu", "3D", "3D")], ["flat", say("Düz", "Flat", "Płaska")]])}${tableChoice("quality", say("Ayrıntı", "Detail", "Szczegóły"), [["auto", auto], ["low", say("Az", "Low", "Mało")], ["medium", say("Orta", "Medium", "Średnio")], ["high", say("Çok", "High", "Dużo")]])}${tableChoice("motion", say("Hareket", "Motion", "Ruch"), [["auto", say("Açık", "On", "Włączony")], ["still", say("Kapalı", "Off", "Wyłączony")]])}
      <div class="menu-end"><button class="text-button danger" data-ui="restart">${say("Yeni bir hayat başlat", "Start a new life", "Zacznij nowe życie")}</button><a class="text-button" href="/" target="_top">${say("TarikLab'a dön", "Back to TarikLab", "Wróć do TarikLab")}</a></div><p class="tiny">${esc(translateText(saveStatus)) || say("Her hamleden sonra kendiliğinden kaydedilir. Kayıt yalnız bu tarayıcıdadır.", "Saved after every move, only in this browser.", "Zapis po każdym ruchu, tylko w tej przeglądarce.")}</p>${mapCredit()}</div>`,
    restart: `<div data-localized><h2 id="dialog-title">${say("Yeni bir hayat?", "A new life?", "Nowe życie?")}</h2><p>${say("Yeni karakterini oluşturduğunda bugünkü otomatik kaydın yerini alır. İstersen önce kayıt dosyanı indir.", "Creating a new character replaces your automatic save. Download your save file first if you want to keep it.", "Utworzenie nowej postaci zastąpi automatyczny zapis. Jeśli chcesz go zachować, najpierw pobierz plik.")}</p><div class="dialog-actions"><button class="primary" data-ui="confirm-restart">${say("Karakter oluştur", "Create character", "Utwórz postać")}</button><button class="secondary" data-ui="export">${say("Kaydı indir", "Download save", "Pobierz zapis")}</button><button class="text-button" data-ui="close">${say("Vazgeç", "Cancel", "Anuluj")}</button></div></div>`,
    help: `<div data-localized><h2 id="dialog-title">${say("Nasıl oynanır?", "How to play", "Jak grać?")}</h2><ol class="help-steps"><li><strong>${say("Şehri tanı.", "Get to know the city.", "Poznaj miasto.")}</strong> ${say("Haritada bir ilçeye dokun. Kartında oraya kaç dakikada ve kaça gidileceği yazar; kartı açınca orada neler olduğunu görürsün.", "Tap a district on the map. Its card shows how long and how much it takes to get there; open the card to see what is there.", "Dotknij dzielnicy na mapie. Jej karta pokazuje, ile trwa i kosztuje dojazd; otwórz ją, by zobaczyć, co tam jest.")}</li><li><strong>${say("Taşlardan birini oyna.", "Play one of the tiles.", "Zagraj jedną z kostek.")}</strong> ${say("Alttaki üç taş, şu an en çok işine yarayacak hamlelerdir. İlerle düğmesi zamanı sıradaki önemli ana taşır.", "The three tiles below are the moves that help you most right now. Advance moves time on to the next event.", "Trzy kostki poniżej to ruchy, które teraz najbardziej pomogą. Dalej przesuwa czas do ważnej chwili.")}</li><li><strong>${say("Bir iş bul.", "Find a job.", "Znajdź pracę.")}</strong> ${say("Bir iş merkezine git ve başvur. Vardiyanı kaçırma; üç kaçan vardiya sözleşmeni bitirir.", "Go to a workplace and apply. Do not miss shifts; three missed shifts end your contract.", "Idź do miejsca pracy i złóż podanie. Nie opuszczaj zmian; trzy nieobecności kończą umowę.")}</li><li><strong>${say("Kendine bak.", "Look after yourself.", "Dbaj o siebie.")}</strong> ${say("Sağlık, enerji, tokluk ve stres üstte durur. Biri azalınca rengi değişir; dokununca akıllı saatin açılır; nabzını, uykunu ve neyin iyi geleceğini gösterir.", "Health, energy, fullness and stress are at the top. A colour change means one is running low; tap to open your watch, which shows your pulse, your sleep and what helps.", "Zdrowie, energia, sytość i stres są u góry. Zmiana koloru oznacza, że coś się kończy; dotknij, by otworzyć zegarek: pokaże tętno, sen i to, co pomoże.")}</li><li><strong>${say("Sözünü tut.", "Keep your word.", "Dotrzymuj słowa.")}</strong> ${say("İnsanlar ne konuştuğunuzu hatırlar. Buluşmalar takvimine yazılır; yolu da hesaba kat.", "People remember what you said. Meetings go into your schedule; allow time to get there.", "Ludzie pamiętają rozmowy. Spotkania trafiają do planu; uwzględnij czas dojazdu.")}</li><li><strong>${say("Gerisi telefonunda.", "The rest is on your phone.", "Reszta jest w telefonie.")}</strong> ${say("Harita, ulaşım, kişiler, banka, alışveriş, emlak, ajanda ve kumar birer uygulama. Bekleyen bir şey varsa telefonunda sayısı yazar.", "Map, transport, contacts, bank, shopping, property, schedule and gambling are apps. A number on the phone says that something waits.", "Mapa, transport, kontakty, bank, zakupy, mieszkania, plan i hazard to aplikacje. Liczba na telefonie oznacza, że coś czeka.")}</li></ol><p class="tiny">${say("Gezinmek zaman harcamaz, yalnız hamleler harcar. Bir hamlenin yanındaki bilgi düğmesi sonucunu önceden gösterir. Fiyatlar oyun içindir; gerçek değildir. Ses kapalıdır.", "Looking around costs no time, only moves do. The info button beside a move shows its result in advance. Prices are made up for the game. There is no sound.", "Przeglądanie nie zajmuje czasu, tylko ruchy. Przycisk informacji przy ruchu pokazuje wynik z góry. Ceny są zmyślone na potrzeby gry. Gra jest bez dźwięku.")}</p>${mapCredit()}</div>`,
  };
  const recovery =
    kind === "menu" && recoverySaves.length
      ? `<p>${esc(translateText("Farklı kayıt kopyaları korundu. İndirip dosyadan yükleyebilirsin."))}</p><div class="dialog-actions">${recoverySaves.map((_, index) => `<button class="secondary" data-ui="recovery:${index}">${esc(translateText("Korunan kayıt kopyasını indir"))} ${index + 1}</button>`).join("")}</div>`
      : "";
  dialog.innerHTML = `<div class="dialog-inner"><button class="dialog-close icon-button" data-ui="close" aria-label="Pencereyi kapat">${icon("close")}</button>${content[kind] || content.menu}${recovery}</div>`;
  showLocalizedDialog();
}
async function handleUi(id) {
  if (id === "expand" && state && !state.expansion) {
    busy = true;
    try {
      await prepareExpansionPreview();
      const saved = await expansionPreview.activateExpansion(state, saveToken, prepareExpansion);
      recoverySaves = saved.recoverySaves ?? recoverySaves;
      if (!saved.ok) {
        announce(saved.message, true);
        return;
      }
      unsaved = false;
      expansionToken = saved.token;
      state = saved.state;
      selectedDistrict = expansionUi.getExpansionView(state).districts.place.districtId;
      expansionProblem = "";
      saveStatus = saved.message;
      render();
      announce(saved.message);
    } catch {
      announce(EXPANSION_LOAD_ERROR, true);
    } finally {
      busy = false;
    }
    return;
  }
  if (id.startsWith("recovery:")) {
    const copy = recoverySaves[Number(id.slice(9))];
    if (!copy) return;
    const url = URL.createObjectURL(new Blob([copy.bytes], { type: "application/json" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `boardworld-recovery-${Number(id.slice(9)) + 1}.json`;
    link.click();
    URL.revokeObjectURL(url);
    announce("Kayıt dosyan indirildi.");
    return;
  }
  if (id.startsWith("language:")) {
    void chooseLanguage(id.slice(9));
    return;
  }
  if (id.startsWith("table:")) {
    const [, key, value] = id.split(":");
    scene.choose(key, value);
    openDialog("menu");
    dialog.querySelector(`[data-ui="${CSS.escape(id)}"]`)?.focus();
    return;
  }
  if (id === "card") {
    cardTall = !cardTall;
    render();
    $(".card-toggle")?.focus({ preventScroll: true });
    return;
  }
  if (id === "resume" && restartFrom) {
    state = restartFrom;
    restartFrom = null;
    tab = "board";
    render();
    return;
  }
  if (id === "menu" || id === "restart" || id === "help" || id === "character") {
    openDialog(id);
    return;
  }
  if (id === "close") {
    dialog.close();
    return;
  }
  if (id === "save" && state) {
    if (busy) return;
    busy = true;
    const result = await saveCurrent(state);
    busy = false;
    saveStatus = result.message;
    announce(result.message, !result.ok);
    updateSaveStatus();
    return;
  }
  if (id === "export" && state) {
    try {
      const blob = new Blob([exportGame(state)], { type: "application/json" }),
        url = URL.createObjectURL(blob),
        link = document.createElement("a");
      link.href = url;
      link.download = `tc-sim-boardworld-gun-${getClock(state).day}.json`;
      link.click();
      URL.revokeObjectURL(url);
      announce("Kayıt dosyan indirildi.");
    } catch (error) {
      announce(`Kayıt indirilemedi: ${error.message}`, true);
    }
    return;
  }
  if (id === "import") {
    $("#import-file").click();
    return;
  }
  if (id === "confirm-restart") {
    await prepareCreation();
    dialog.close();
    restartFrom = state;
    state = null;
    lastOutcome = null;
    render();
    $("#character-name")?.focus();
    return;
  }
  if (id === "dismiss-outcome") {
    lastOutcome = null;
    render();
  }
}
function readAppointmentForm(form) {
  const data = new FormData(form),
    kind = String(data.get("kind") || "meeting");
  return {
    kind,
    npcId: kind === "meeting" ? String(data.get("npcId") || "") : "",
    subjectId: kind === "meeting" ? "" : String(data.get("subjectId") || ""),
    day: Number(data.get("day")),
    minute: Number(data.get("minute")),
    venue: String(data.get("venue") || ""),
    duration: Number(data.get("duration") || appointmentDraft?.duration || 60),
    repeat: String(data.get("repeat") || "none"),
  };
}
function handleLivingControl(button) {
  const data = button.dataset;
  if ("calendarNew" in data || "calendarBrowse" in data) {
    tab = "plan";
    if ("calendarNew" in data) {
      calendarDay = Math.max(getClock(state).day, calendarDay || 0);
      appointmentDraft = null;
      editingEntry = "";
      proposalOpen = true;
    }
    render();
    const target = "calendarNew" in data ? $(".calendar-proposal") : $(".calendar-board");
    target?.scrollIntoView({ block: "start" });
    $("calendarNew" in data ? "#appointment-form [name=kind]" : "[data-calendar-mode=day]")?.focus({
      preventScroll: true,
    });
    return true;
  }
  if (data.projectType) {
    projectType = data.projectType;
    projectAction = "";
    render();
    $("#project-form")?.scrollIntoView({ block: "center" });
    $("#project-form [name=action]")?.focus({ preventScroll: true });
    return true;
  }
  if (data.calendarMode) {
    calendarMode = data.calendarMode;
    render();
    return true;
  }
  if (data.calendarDay) {
    calendarDay = Number(data.calendarDay);
    if (appointmentDraft) appointmentDraft.day = calendarDay;
    tab = "plan";
    render();
    return true;
  }
  if (data.calendarWeek) {
    calendarDay = Math.max(getClock(state).day, calendarDay + Number(data.calendarWeek) * 7);
    if (appointmentDraft) appointmentDraft.day = calendarDay;
    render();
    return true;
  }
  if (data.calendarDistrict) {
    selectedDistrict = data.calendarDistrict;
    tab = "plan";
    render();
    return true;
  }
  if ("calendarReset" in data) {
    editingEntry = "";
    proposalOpen = false;
    appointmentDraft = null;
    render();
    return true;
  }
  if (data.scheduleNpc) {
    selectedNpc = data.scheduleNpc;
    tab = "plan";
    calendarDay = getClock(state).day;
    appointmentDraft = null;
    editingEntry = "";
    proposalOpen = true;
    render();
    $(".calendar-proposal")?.scrollIntoView({ block: "start" });
    $("#appointment-form [name=npcId]")?.focus({ preventScroll: true });
    return true;
  }
  const entryId =
    data.calendarEdit ||
    (data.action?.startsWith("calendar:reschedule:")
      ? data.action.slice("calendar:reschedule:".length)
      : "");
  if (entryId) {
    const entry = state.calendar.entries.find((e) => e.id === entryId);
    if (!entry) return true;
    editingEntry = entry.id;
    calendarDay = Math.floor(entry.start / 1440) + 1;
    tab = "plan";
    appointmentDraft = {
      kind: entry.kind,
      npcId: entry.npcId,
      subjectId: entry.subjectId,
      day: calendarDay,
      minute: entry.start % 1440,
      venue: entry.venue,
      duration: entry.end - entry.start,
      repeat: entry.recurrenceId ? "weekly" : "none",
    };
    render();
    $(".calendar-proposal")?.scrollIntoView({ block: "start" });
    $("#appointment-form [name=minute]")?.focus({ preventScroll: true });
    return true;
  }
  if ("calendarPreview" in data) {
    const payload = readAppointmentForm($("#appointment-form")),
      id = editingEntry ? `calendar:reschedule:${editingEntry}` : "calendar:propose";
    const forecast = presentForecast(previewAction(state, id, payload)),
      action = {
        id,
        label: editingEntry ? "Planını yeniden öner" : "Takvim önerisi",
        description: `${payload.day}. gün ${clockText(payload.minute)} · ${payload.duration} dakika. Uygunluk ve yolculuk aynı takvimde kontrol edilir.`,
      };
    previewPayload = payload;
    dialog.innerHTML = `<div class="dialog-inner forecast-dialog"><button class="dialog-close icon-button" data-ui="close" aria-label="Pencereyi kapat">${icon("close")}</button>${renderPreview(forecast, inWords(action))}</div>`;
    showLocalizedDialog();
    return true;
  }
  return false;
}
document.addEventListener("click", async (event) => {
  if (busy) return;
  const familyLink = event.target.closest('a[href^="#family-"]');
  if (familyLink) {
    const target = document.getElementById(familyLink.getAttribute("href").slice(1));
    if (target) { event.preventDefault(); target.open = true; target.querySelector("summary")?.focus(); target.scrollIntoView({ block: "center" }); }
    return;
  }
  const network = event.target.closest("[data-network-npc]");
  if (network) {
    selectedNpc = network.dataset.networkNpc;
    tab = "people";
    render();
    $(".profile-head")?.focus({ preventScroll: true });
    $(".profile-head")?.scrollIntoView({ block: "start" });
    return;
  }
  const button = event.target.closest("button");
  if (!button || button.disabled) return;
  if (button.dataset.decisionTarget) {
    tab = button.dataset.decisionTarget;
    if (button.dataset.targetNpc) selectedNpc = button.dataset.targetNpc;
    if (button.dataset.targetDistrict) selectedDistrict = button.dataset.targetDistrict;
    if (button.dataset.targetDay) calendarDay = Number(button.dataset.targetDay);
    render();
    const id = button.dataset.targetEvent;
    const destination = id
      ? document.querySelector(
          `[data-systemic="${CSS.escape(id)}"],[data-story="${CSS.escape(id)}"]`,
        )
      : tab === "people"
        ? $(".profile-head")
        : $("#panel-heading");
    destination?.scrollIntoView({ block: "start" });
    destination?.focus({ preventScroll: true });
    return;
  }
  if (handleLivingControl(button)) return;
  if (button.dataset.table) {
    const how = button.dataset.table;
    if (how === "in" || how === "out") return scene.zoom(how === "in" ? 1.45 : 1 / 1.45);
    selectedDistrict = state.expansion && expansionUi ? expansionView().districts.place.districtId : state.location;
    render();
    scene.focus(selectedDistrict);
    return;
  }
  if (button.dataset.preview) {
    const action = actions.find((a) => a.id === button.dataset.preview);
    if (!action) return;
    previewPayload = null;
    const forecast = presentForecast(previewAction(state, action.id));
    dialog.innerHTML = `<div class="dialog-inner forecast-dialog"><button class="dialog-close icon-button" data-ui="close" aria-label="Pencereyi kapat">${icon("close")}</button>${renderPreview(forecast, inWords(action))}</div>`;
    showLocalizedDialog();
    return;
  }
  if (button.dataset.previewCommit) {
    const id = button.dataset.previewCommit;
    dialog.close();
    await commit(id, previewPayload || undefined);
    previewPayload = null;
    return;
  }
  if (button.dataset.nowAction) {
    commit(button.dataset.nowAction);
    return;
  }
  if (button.dataset.action) {
    commit(button.dataset.action);
    return;
  }
  if (button.dataset.tab) {
    busy = true;
    try {
      if (button.dataset.tab.startsWith("expansion")) await prepareExpansionPreview();
      tab = button.dataset.tab;
      lastOutcome = null;
      const from = button.closest(".primary-nav") ? `.primary-nav [data-tab="${CSS.escape(tab)}"]` : "";
      render();
      ($(from || "#panel-heading") || $("#panel-heading"))?.focus({ preventScroll: true });
    } catch {
      announce(EXPANSION_LOAD_ERROR, true);
    } finally {
      busy = false;
    }
    return;
  }
  if (button.dataset.worldDistrict) {
    selectedDistrict = button.dataset.worldDistrict;
    render();
    // On the phone's map the chosen district is told below the list: bring it into view.
    if (button.classList.contains("world-node")) $(".sheet-body .world-inspector")?.scrollIntoView({ block: "start" });
    return;
  }
  if (button.dataset.district) {
    selectedDistrict = button.dataset.district;
    render();
    return;
  }
  if (button.dataset.npc) {
    selectedNpc = button.dataset.npc;
    tab = "people";
    render();
    $(".profile-head")?.focus({ preventScroll: true });
    return;
  }
  if (button.dataset.ui) handleUi(button.dataset.ui);
});
document.addEventListener("keydown", (event) => {
  // Escape works like the phone's own back button: from an app to the home screen, from there to the map.
  if (event.key === "Escape" && !dialog.open && state) $(":is(.is-phone, .is-watch) :is(.phone-back, .sheet-close)")?.click();
  if ((event.key === "Enter" || event.key === " ") && event.target.matches("[data-network-npc]")) {
    event.preventDefault();
    event.target.dispatchEvent(new MouseEvent("click", { bubbles: true }));
  }
});
document.addEventListener("submit", async (event) => {
  if (busy) {
    event.preventDefault();
    return;
  }
  if (event.target.id === "appointment-form") {
    event.preventDefault();
    const payload = readAppointmentForm(event.target);
    const id = editingEntry ? `calendar:reschedule:${editingEntry}` : "calendar:propose";
    await commit(id, payload);
    return;
  }
  if (event.target.id === "project-form") {
    event.preventDefault();
    return;
  }
  if (event.target.id === "intent-form") {
    event.preventDefault();
    const data = new FormData(event.target);
    intentFilters = {
      intent: String(data.get("intent") || "all"),
      query: String(data.get("query") || ""),
      npcId: String(data.get("npcId") || ""),
      location: String(data.get("location") || ""),
    };
    render();
    $(".intent-results")?.scrollIntoView({ block: "start" });
    return;
  }
  if (event.target.id !== "create-form") return;
  event.preventDefault();
  const data = new FormData(event.target),
    name = String(data.get("name") || "").trim();
  if (name.length < 2) {
    announce("Karakter adı en az iki harf olmalı.", true);
    $("#character-name").focus();
    return;
  }
  busy = true;
  const previousLife = restartFrom;
  await prepareExpansion();
  state = createGame({
    name,
    scenario: String(data.get("scenario")),
    education: String(data.get("education")),
    trait: String(data.get("trait")),
    seed: 2026,
    expansion: true,
    startingDistrict: String(data.get("startingDistrict")),
    lifePath: String(data.get("lifePath")),
  });
  tab = "board";
  recentMoves = [];
  openFolds.clear();
  calendarDay = null;
  appointmentDraft = null;
  editingEntry = "";
  selectedDistrict = expansionUi.getExpansionView(state).districts.place.districtId;
  const saved = await saveCurrent(state);
  busy = false;
  saveStatus = saved.message;
  if (saved.conflict) {
    state = previousLife;
    restartFrom = null;
    render();
    announce(saved.message, true);
    return;
  }
  restartFrom = null;
  render();
  announce("Hayatın başladı.", false, true);
  $("#panel-heading")?.focus({ preventScroll: true });
});
document.addEventListener("change", (event) => {
  if (event.target.closest("#create-form")) {
    if (event.target.name === "startCity") showCityDistricts(event.target.form, event.target.value);
    if (["startCity", "startingDistrict"].includes(event.target.name)) updateScene();
    creationUi.updateStartSummary();
    // What a chosen life means is told under the tiles; on a phone that line may lie behind the button.
    if (event.target.name === "lifePath") $("#start-summary").scrollIntoView({ block: "nearest", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }
  if (event.target.matches("[data-game-language]")) {
    void chooseLanguage(event.target.value);
    return;
  }
  if (event.target.matches("[data-household-choice]")) {
    householdChoice = event.target.value;
    render();
    $("[data-household-choice]")?.focus({ preventScroll: true });
    return;
  }
  if (event.target.matches("[data-policy-field]")) {
    const field = event.target.dataset.policyField;
    commit(event.target.value);
    $(`[data-policy-field="${field}"]`)?.focus({ preventScroll: true });
    return;
  }
  if (event.target.closest("#project-form")) {
    const values = new FormData(event.target.form);
    projectType = String(values.get("type") || "qualification");
    projectAction = event.target.name === "type" ? "" : String(values.get("action") || "");
    const name = event.target.name;
    render();
    $(`#project-form [name="${name}"]`)?.focus({ preventScroll: true });
    return;
  }
  if (event.target.closest("#appointment-form")) {
    appointmentDraft = readAppointmentForm(event.target.form);
    if (event.target.name === "kind") {
      appointmentDraft.subjectId = "";
      appointmentDraft.venue = "";
      if (appointmentDraft.kind === "meeting") appointmentDraft.npcId = selectedNpc;
    }
    if (event.target.name === "subjectId") appointmentDraft.venue = "";
    if (event.target.name === "day") calendarDay = appointmentDraft.day;
    const name = event.target.name;
    render();
    $(`#appointment-form [name="${name}"]`)?.focus({ preventScroll: true });
    return;
  }
  if (event.target.name === "scenario" && event.target.value === "graduate")
    $('select[name="education"]').value = "university";
  if (event.target.name === "trait")
    $("#trait-description").textContent = translateText(
      lookup(TRAITS, event.target.value)?.description || "",
    );
});
$("#import-file").addEventListener("change", async (event) => {
  const file = event.target.files?.[0];
  event.target.value = "";
  if (!file || busy) return;
  busy = true;
  try {
    if (file.size > 2_000_000) {
      announce("Bu kayıt dosyası çok büyük.", true);
      return;
    }
    const importToken = saveToken;
    const bytes = await file.text();
    if (isExpansionSave(bytes)) await prepareExpansion();
    const imported = importGame(bytes);
    if (!imported.state) {
      announce(imported.message || "Kayıt geçersiz. Mevcut oyun korundu.", true);
      return;
    }
    const restored =
      state?.expansion && !imported.state.expansion ? expandGame(imported.state) : imported.state;
    const saved = await saveCurrent(restored, importToken);
    if (!saved.ok) {
      announce(saved.message || "Kayıt saklanamadı. Mevcut oyun korundu.", true);
      return;
    }
    state = restored;
    restartFrom = null;
    if (state.expansion) expansionProblem = "";
    calendarDay = null;
    appointmentDraft = null;
    editingEntry = "";
    previewPayload = null;
    saveStatus = saved.message;
    lastOutcome = null;
    selectedDistrict = state.location;
    if (state.expansion && expansionUi) selectedDistrict = expansionUi.getExpansionView(state).districts.place.districtId;
    tab = "board";
    dialog.close();
    render();
    announce(imported.message || "Kayıt yüklendi; kaldığın yerden devam edebilirsin.");
  } catch (error) {
    announce(`Dosya okunamadı. Mevcut oyun korundu: ${error.message}`, true);
  } finally {
    busy = false;
  }
});
dialog.addEventListener("click", (event) => {
  if (event.target === dialog) {
    const r = dialog.getBoundingClientRect();
    if (
      event.clientX < r.left ||
      event.clientX > r.right ||
      event.clientY < r.top ||
      event.clientY > r.bottom
    )
      dialog.close();
  }
});
// Read-only diagnostics: browser acceptance can inspect the same state rendered by the UI.
window.boardworldInspect = () => (state ? structuredClone(state) : null);
async function refreshRemoteSave(expanded) {
  if (busy || unsaved || Boolean(state?.expansion) !== expanded) return;
  busy = true;
  try {
    const loaded = await (expanded ? loadExpansionLocked() : loadGameLocked());
    if (loaded.state && (!expanded || loaded.token)) {
      if (expanded) {
        if (loaded.token.generation <= expansionToken?.generation) return;
        expansionToken = loaded.token;
      } else saveToken = loaded.token;
      state = loaded.state;
      recoverySaves = loaded.recoverySaves ?? recoverySaves;
      calendarDay = null;
      appointmentDraft = null;
      editingEntry = "";
      previewPayload = null;
      dialog.close();
      saveStatus = loaded.message;
      selectedDistrict = expanded ? expansionUi.getExpansionView(state).districts.place.districtId : state.location;
      lastOutcome = null;
      render();
      announce(
        loaded.recoverySaves?.length
          ? loaded.message
          : "Başka bir sekmedeki güncel kaydın yüklendi. Oyun aynı noktadan devam ediyor.",
      );
    }
  } catch {
    announce("Diğer sekmenin kaydı okunamadı. Bu sekmedeki ilerlemeni dosyaya indir.", true);
  } finally {
    busy = false;
  }
}
window.addEventListener("storage", (event) => {
  if ([SAVE_KEY, BACKUP_KEY].includes(event.key)) void refreshRemoteSave(false);
});
if (!state) await prepareCreation();
await initLocale(() => {
  dialog.close();
  hideNotice();
  $("#notice").textContent = "";
  $(".skip-link").textContent = "Oyuna geç";
  render();
  localizeTree($(".skip-link"));
});
render();
localizeTree($(".skip-link"));
// A save that opened as usual needs no word; a rescued copy or a browser that cannot save does.
const opening = expansionProblem || (state?.expansion ? saveStatus : initialLoad?.message);
if (opening) announce(opening, Boolean(expansionProblem), opening === "Kayıt doğrulandı ve yüklendi.");
