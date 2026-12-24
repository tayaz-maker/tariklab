import { HELP_SECTIONS } from "./help.js";
import {
  bootGame,
  frontMenu,
  bindFrontMenu,
  savePanel,
  bindSavePanel,
  escapeHtml as h,
  text as t,
} from "../next-wave/shared/runtime.js";
import { compactNavigation } from "../shared/compact-navigation.js";
import { actionInfo, createTown, normalizeTown, applyTownAction, population, TOWN_STAGES, VILLAGE_NAME } from "./sim.js";
import { NPCS } from "./data.js";
import { T, capacityCells, deedOf, endingTitle, goalLine, help, history, monthStrip, navButtons, lira, number, peopleChart, pinsFor, townPanel, tr } from "./presentation.js";
import { createLineCache, requestLine } from "../shared/ai-line.js";
import { factsFor, fallbackLine } from "./ai-voice.js";
import { createVillage } from "./village/village.js";
import { phoneButton, phoneHtml } from "./phone.js";
import { pageOf, readPage, sceneOf } from "./village/album.js";
import { futures } from "./village/futures.js";
import { ALTITUDE, PLATE, boardsFor, count, monthName, pageNews, reader, say, seasonName, upper } from "./village/words.js";
import { isWet } from "./village/light.js";
import { nextVoice } from "./village/voices.js";
import { MORE, TOOL_ICONS } from "./village/icons.js";

const root = document.body;
const wait = (ms) => new Promise((done) => setTimeout(done, ms));
/* A press counts for the page the player saw when pressing. On a slow phone the second tap of a
 * double tap arrives after the page has changed; without this it would close the next month too,
 * or answer the request that moved up under the finger. */
const PAUSE = 150,
  MONTH_PAUSE = 350;
let changedAt = -Infinity,
  closedAt = -Infinity;
function meant(event, closing = false) {
  const now = performance.now(),
    pressed = event.timeStamp > 0 && event.timeStamp <= now ? event.timeStamp : now;
  return pressed - changedAt > PAUSE && !(closing && pressed - closedAt < MONTH_PAUSE);
}
const still = () => Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);

/* ---- a villager's word (AI line with a written fallback) ---- */
const voices = createLineCache();
const contentLang = () => {
  const lang = window.tlabI18n?.getLang?.();
  return lang === "en" || lang === "pl" ? lang : "tr";
};
function listenBlock(s, id) {
  const said = voices.get(s.month, id);
  const label = said?.status === "loading" ? t("Dinleniyor…", "Listening…") : t("Dinle", "Listen");
  const line = said?.status === "done" ? `<p class="npc-ai-line" data-source="${h(said.source)}">“${h(said.line)}”</p>` : "";
  return `<div class="npc-listen"><button type="button" class="npc-listen__button" data-listen="${h(id)}" ${said ? "disabled" : ""}>${label}</button>${line}</div>`;
}
async function listenTo(session, id) {
  const s = session.state;
  const def = NPCS.find((d) => d.id === id);
  const npc = s?.npcs.find((n) => n.id === id);
  if (!s || !def || !npc || voices.get(s.month, id)) return;
  const month = s.month;
  const lang = contentLang();
  const stage = TOWN_STAGES.find((x) => x.id === s.progression?.stage);
  const memory = npc.memory?.length ? tr(npc.memory.at(-1).text) : "";
  const fallback = fallbackLine(def, npc, { lang, month });
  voices.set(month, id, { status: "loading" });
  draw(session);
  const facts = factsFor(s, def, npc, { lang, stage: stage ? tr(stage.label) : "", memory, population: population(s) });
  const result = await requestLine(facts, fallback);
  voices.set(month, id, { status: "done", line: result.line, source: result.source });
  if (session.state && session.state.month === month) draw(session);
}

/* ---- the village on the page ---- */
let live = null;
const make = (tag, className) => Object.assign(document.createElement(tag), { className });
const plate = make("div", "plate"),
  caption = make("p", "village-caption"),
  chapter = make("div", "chapter");
for (const el of [plate, chapter]) el.setAttribute("aria-hidden", "true");
const village = createVillage({
  onPlace: (id) => openPlace(id),
  onRequest: (request, id) => openPlace(id, request),
  clear: () => [plate.firstElementChild, caption],
  onKind: (kind) => (document.documentElement.dataset.village = kind),
});
/** The sign at the entrance: the name, and how many still live here. */
function showPlate(name, people, { ending = "", start = 900 } = {}) {
  const long = name.length;
  plate.className = `plate${ending ? ` is-${ending}` : ""}${people < 480 ? " is-worn" : ""}`;
  plate.innerHTML = `<div class="plate-board" style="--long:${Math.max(6, Math.min(30, long))}">${ending === "sold" ? `<em>${h(T("ŞİRKET ARAZİSİ", "COMPANY LAND", "TEREN FIRMY"))}</em>` : ""}<strong>${h(upper(name))}</strong><span>${h(say(PLATE.people))} <b class="${people < start ? "is-down" : people > start ? "is-up" : ""}">${count(people)}</b></span><span>${h(say(PLATE.high))} ${count(ALTITUDE)}</span></div><i></i><i></i>`;
}
function showCaption(text) {
  if (caption.textContent !== text) caption.textContent = text;
  caption.hidden = !text;
}
/** A new month writes its name over the valley and lets it fade. */
function showChapter(big, small) {
  chapter.innerHTML = `<strong>${h(big)}</strong><span>${h(small)}</span>`;
  chapter.classList.remove("is-on");
  void chapter.offsetWidth;
  chapter.classList.add("is-on");
}
function mount(host) {
  if (!host || host.contains(village.element)) return;
  chapter.classList.remove("is-on");
  host.prepend(village.element, chapter, plate, caption);
}
/** The working day passes with the month's capacity: at dusk the crews are done. */
function hourOf(s) {
  // At the end the lit windows are counted.
  if (s.ended) return "dusk";
  const k = (s.capacityUsed || 0) / (s.capacityMax || 10);
  return k > 1 ? "dusk" : k >= 0.75 ? "golden" : k >= 0.35 ? "noon" : "morning";
}
/** Pages of the album up to now; the last one is replaced by the village as it is. */
const pagesOf = (s) => {
  const kept = (s.album || []).slice(0, -1),
    last = (s.album || []).at(-1);
  return [...kept, { m: last?.m ?? 0, r: pageOf(s) }];
};
/** The campaign ends in February; the last picture is taken in the spring that follows. */
const seasonMonth = (s) => (s.ended ? 25 : s.month);
/** What is written in the village: the boards, the name on the hill, the sign at the entrance. */
const wordsFor = (name, people) => ({ ...boardsFor(name), plate: [upper(name), `${say(PLATE.people)} ${count(people)}`] });
const pictureOf = (s, { hour = hourOf(s), month = seasonMonth(s), pages = pagesOf(s) } = {}) => ({
  scene: sceneOf(pages, month),
  hour,
  words: wordsFor(s.name, readPage(pages[pages.length - 1].r).population),
});
const monthLine = (month) => `${monthName(month)}, ${isWet(month) ? T("yağmurlu", "rainy", "deszczowy") : seasonName(month)}`;

/* ---- what the panels leave free ---- */
let bare = false;
/** Tells the village which part of the page is its own: it moves there. */
function layout() {
  const W = innerWidth,
    H = innerHeight,
    free = { x0: 0, y0: 0, x1: W, y1: H },
    box = (selector) => {
      const r = root.querySelector(selector)?.getBoundingClientRect();
      return r && r.width > 1 && r.height > 1 ? r : null;
    };
  if (!bare) {
    const start = box(".opening-panel") || box(".setup-shell"),
      desk = box("#town-desk"),
      head = box(".town-command"),
      rail = box(".town-nav"),
      dock = box("#town-dock");
    if (start && start.width < W * 0.72) free.x0 = start.right;
    else if (start) free.y1 = start.top;
    if (desk && desk.left > W * 0.28) free.x1 = desk.left - 8;
    else if (desk) free.y1 = desk.top - 26;
    // The month's button floats over the lower corner of the village on a phone.
    const foot = desk && desk.left <= W * 0.28 ? box("#desk-foot") : null;
    if (foot) free.shut = { x0: foot.left, y0: foot.top, x1: foot.right, y1: foot.bottom };
    if (head) free.y0 = head.bottom;
    if (rail && rail.height > rail.width) free.x0 = rail.right;
    else if (rail) free.y1 = Math.min(free.y1, rail.top);
    if (dock && dock.top > H * 0.5) free.y1 = Math.min(free.y1, dock.top - 4);
    const farewell = box("#finale-title");
    if (farewell) free.y1 = Math.min(free.y1, farewell.top);
  }
  // A sheet pulled over everything leaves the village where it was.
  if (free.y1 - free.y0 < 90 || free.x1 - free.x0 < 140) return;
  village.setFree(free);
}
const frames = new ResizeObserver(() => layout());
function watchFrames(...selectors) {
  frames.disconnect();
  frames.observe(document.documentElement);
  for (const selector of selectors) {
    const el = root.querySelector(selector);
    if (el) frames.observe(el);
  }
  layout();
}
/** Everything but the village steps aside. */
function setBare(on) {
  bare = on;
  root.querySelector(".town-root")?.classList.toggle("is-bare", on);
  layout();
  if (live?.state) village.lookAt(on ? "watch" : placeOnScreen(live.state), 2.2);
  root.querySelector(on ? "#watch-back" : "#phone-open")?.focus({ preventScroll: true });
}
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && bare) setBare(false);
});
const placeOnScreen = (s) => (s.ended && s.ui.screen === "report" ? "finale" : s.ui.screen === "place" ? s.ui.place : s.ui.screen);

let seen = { key: "", done: -1, state: null },
  turning = 0,
  hush = 0,
  looking = null;
/** Brings the picture in line with the save. A closed month passes through one night. */
function syncVillage(s) {
  const pages = pagesOf(s),
    key = [s.name, reader(), hourOf(s), seasonMonth(s), pages.length, pages.at(-1).r].join("|"),
    ending = s.ended ? s.ending.id : "",
    people = population(s),
    start = readPage(pages[0].r).population;
  village.setPins(pinsFor(s));
  if (looking !== null) return;
  if (key === seen.key) return;
  const passed = seen.state === s && s.completedMonths === seen.done + 1,
    mine = ++turning,
    calm = () => {
      showPlate(s.name, people, { ending, start });
      showCaption("");
    };
  seen = { key, done: s.completedMonths, state: s };
  if (!passed || still()) {
    calm();
    village.show(pictureOf(s), { fade: 500, film: 1.6 });
    return;
  }
  const closed = s.completedMonths,
    change = s.report?.migration ?? 0,
    world = village.kind === "world";
  hush = performance.now() + 7000;
  village.speak(null);
  void (async () => {
    showPlate(s.name, people, { start });
    showCaption(`${monthName(closed)}: ${pageNews(s.album.at(-1)?.h, change)}`);
    if (world) village.lookAt("night", 2.4);
    await village.show(pictureOf(s, { hour: "night", month: closed, pages: s.album }), { fade: 380, film: 1.7 });
    if (mine !== turning) return;
    village.movers(change);
    await wait(world ? 2100 : 1500);
    if (mine !== turning) return;
    calm();
    if (!s.ended) showChapter(monthName(s.month), T(`${s.month}. ay`, `Month ${s.month}`, `Miesiąc ${s.month}`));
    if (world) village.lookAt(placeOnScreen(s), 3);
    village.show(pictureOf(s), { fade: 850, film: 2.2 });
  })();
}

/** Now and then somebody says something, unless another thing is going on. */
const heard = [];
function listenIn() {
  setTimeout(listenIn, 13_000 + Math.random() * 11_000);
  const s = live?.state;
  if (!s || s.ended || bare || looking !== null || performance.now() < hush || document.hidden || !village.visible || document.querySelector("dialog[open]")) return;
  const pins = pinsFor(s),
    next = nextVoice(s, { heard, busy: pins.filter((p) => p.balloon).map((p) => p.id) });
  if (!next || !village.speak(next.at, h(say(next.row)))) return;
  heard.push(next.index);
  if (heard.length > 14) heard.shift();
}
setTimeout(listenIn, 7000);

/* ---- looking back ---- */
function lookAt(s, index) {
  const pages = s.album,
    at = pages[index];
  looking = index;
  turning++;
  const month = Math.max(1, at.m),
    now = readPage(at.r).population,
    before = index ? readPage(pages[index - 1].r).population : now,
    line = at.m === 0 ? T("Başlangıç", "The first day", "Początek") : `${T(`${at.m}. ay`, `Month ${at.m}`, `Miesiąc ${at.m}`)}, ${monthName(month)}`;
  showPlate(s.name, now, { start: readPage(pages[0].r).population });
  showCaption(line);
  const note = root.querySelector("#album-note");
  if (note) note.textContent = `${line}: ${T(`${count(now)} kişi`, `${count(now)} people`, `ludność ${count(now)}`)}. ${pageNews(at.h, now - before)}.`;
  const chart = root.querySelector("#album .people-chart");
  if (chart) chart.outerHTML = peopleChart(s, index);
  const slider = root.querySelector("#album-month");
  if (slider && Number(slider.value) !== index) slider.value = String(index);
  drawDock(s);
  return village.show({ scene: sceneOf(pages.slice(0, index + 1), month), hour: "golden", words: wordsFor(s.name, now) }, { fade: 180, film: 0.35 });
}
function stopLooking() {
  if (looking === null) return;
  looking = null;
  playing++;
  seen = { ...seen, key: "" };
}
/** The row of months below the village, and the way back from a look at one of them. */
function drawDock(s) {
  const dock = root.querySelector("#town-dock");
  if (!dock) return;
  const today = looking !== null && looking < s.album.length - 1;
  dock.classList.toggle("is-looking", today);
  dock.innerHTML = `${goalLine(s)}${monthStrip(s, looking)}${today ? `<button type="button" id="back-today">${T("Bugüne dön", "Back to today", "Wróć do dziś")}</button>` : ""}`;
}
function leaveAlbum(s) {
  stopLooking();
  const slider = root.querySelector("#album-month");
  if (slider) slider.value = slider.max;
  drawDock(s);
  syncVillage(s);
}
let playing = 0;
async function playAlbum(s) {
  const mine = ++playing,
    button = root.querySelector("#album-play");
  if (button) button.textContent = T("Durdur", "Stop", "Zatrzymaj");
  for (let i = 0; i < s.album.length; i++) {
    await lookAt(s, i);
    await wait(i === 0 ? 700 : 380);
    if (mine !== playing) break;
  }
  const again = root.querySelector("#album-play");
  if (again && mine === playing) again.textContent = T("Baştan izle", "Watch from the start", "Obejrzyj od początku");
}
function bindAlbum(s) {
  const slider = root.querySelector("#album-month");
  if (!slider) return;
  const stop = () => {
    playing++;
    root.querySelector("#album-play").textContent = T("Baştan izle", "Watch from the start", "Obejrzyj od początku");
  };
  slider.addEventListener("input", () => {
    stop();
    lookAt(s, Number(slider.value));
  });
  let running = false;
  root.querySelector("#album-play").addEventListener("click", async () => {
    if (running) return stop();
    running = true;
    await playAlbum(s);
    running = false;
  });
  const last = s.album.length - 1,
    note = root.querySelector("#album-note");
  if (note && looking === null) {
    const now = readPage(s.album[last].r).population;
    note.textContent = `${T("Bugün", "Today", "Dziś")}: ${T(`${count(now)} kişi`, `${count(now)} people`, `ludność ${count(now)}`)}.`;
  }
}
async function openFilm(s) {
  try {
    const { filmDialog } = await import("./village/film.js");
    const { box } = filmDialog(s, { photograph: village.kind === "world" ? village.photograph : null });
    // The signs in the village say today's number again.
    box.addEventListener("close", () => village.rename());
  } catch {
    const notice = root.querySelector(".notice");
    notice.textContent = T("GIF aracı yüklenemedi. Bağlantını kontrol edip yeniden dene.", "The GIF tool could not be loaded. Check your connection and try again.", "Nie udało się wczytać narzędzia GIF. Sprawdź połączenie i spróbuj ponownie.");
    notice.classList.remove("is-routine");
    notice.classList.add("is-bad");
    notice.scrollIntoView({ block: "center" });
  }
}

/* ---- before the game ---- */
let view = "menu",
  draft = { name: VILLAGE_NAME, context: "balanced" },
  preview = 0;
/** Two futures of the same village, month after month, until somebody presses a button. */
async function playFutures() {
  const mine = ++preview,
    show = async (run, i, fade) => {
      const at = Math.min(run.pages.length - 1, i),
        people = readPage(run.pages[at]).population;
      const done = await village.show({ scene: sceneOf(run.pages.slice(0, at + 1), at + 1), hour: "dusk", words: wordsFor(VILLAGE_NAME, people) }, { fade, film: fade / 800 });
      if (mine !== preview) return false;
      showPlate(VILLAGE_NAME, people);
      showCaption(at ? `${say(run.title)}: ${T(`${at}. ay`, `month ${at}`, `miesiąc ${at}`)}` : T("Bugün", "Today", "Dziś"));
      return done;
    };
  const runs = futures();
  if (still()) return void show(runs[0], 0, 0);
  if (!(await show(runs[0], 0, 0))) return;
  await wait(1900);
  for (let round = 0; round < 2; round++)
    for (const run of runs) {
      for (const i of [0, 4, 8, 12, 15, 18, 21, 24]) {
        while (document.hidden) await wait(400);
        if (mine !== preview) return;
        if (i || round || run !== runs[0]) await show(run, i, i ? 1100 : 1500);
        if (mine !== preview) return;
        await wait(i === 24 ? 3400 : 700);
      }
      if (mine !== preview) return;
    }
}
/** Every save shows its own village, photographed at dusk. */
let gallery = 0;
async function hangPictures(session, cards) {
  const mine = ++gallery;
  await village.ready;
  // The large picture first; the small ones can wait a moment.
  await wait(500);
  for (const card of cards) {
    const s = session.slotState(Number(card.dataset.selectSlot));
    if (!s) continue;
    const picture = await village.picture(pictureOf(s, { hour: "dusk" }), 300, 188);
    if (mine !== gallery || !card.isConnected) return;
    if (picture) {
      picture.setAttribute("aria-hidden", "true");
      card.querySelector(".slot-picture").replaceChildren(picture);
    }
  }
}
/** How far a saved village is, in a few words. */
const howFar = (s) => (!s ? T("Boş", "Empty", "Puste") : s.ended ? T("24 ay tamam", "24 months done", "24 miesiące za tobą") : T(`${s.month}. ay`, `Month ${s.month}`, `Miesiąc ${s.month}`));
const saveName = (n) => T(`Kayıt ${n}`, `Save ${n}`, `Zapis ${n}`);
function drawMenu(session) {
  root.innerHTML = `<main class="game-root opening"><div class="opening-view" id="opening-view"></div>${frontMenu(session, {
    title: "SON KÖY MANAGER",
    eyebrow: "",
    kicker: " ",
    pitch: t("Herkes gidiyor. Sen kalıp köyü ayakta tutmaya çalışıyorsun.", "Everyone is leaving. You stay and try to keep the village standing."),
    help: HELP_SECTIONS,
    slotSummary: (s) => `${s.name}, ${s.ended ? T("24 ay tamam", "24 months done", "24 miesiące za tobą") : T(`${s.month}. ay`, `month ${s.month}`, `miesiąc ${s.month}`)}, ${T(`${count(population(s))} kişi`, `${count(population(s))} people`, `ludność ${count(population(s))}`)}`,
  })}</main>`;
  // The title and everything to press stand in one column beside the village.
  const menu = root.querySelector(".front-menu"),
    panel = make("div", "opening-panel");
  menu.querySelector("h1").innerHTML = "<b>SON KÖY</b> <span>MANAGER</span>";
  panel.append(...menu.children);
  menu.append(panel);
  // A long rule book opens under the buttons, where there is room for it.
  const cards = [...menu.querySelectorAll(".slot-card")];
  menu.classList.toggle("is-first", !cards.some((card) => session.slotState(Number(card.dataset.selectSlot))));
  for (const card of cards) {
    const s = session.slotState(Number(card.dataset.selectSlot));
    card.classList.toggle("is-empty", !s);
    card.innerHTML = `<i class="slot-picture"></i><strong>${h(s ? s.name : saveName(card.dataset.selectSlot))}</strong><span>${h(howFar(s))}</span>`;
  }
  mount(root.querySelector("#opening-view"));
  village.setPins([]);
  village.lookAt("opening", 3);
  watchFrames(".opening-panel");
  const saved = session.slotState();
  if (saved) {
    preview++;
    showPlate(saved.name, population(saved), { ending: saved.ended ? saved.ending.id : "", start: readPage(saved.album[0].r).population });
    showCaption(monthLine(seasonMonth(saved)));
    village.show(pictureOf(saved, { hour: "dusk" }), { fade: 600, film: 1.2 });
    menu.querySelector("#menu-continue")?.classList.add("primary");
    menu.querySelector("#menu-new")?.classList.remove("primary");
  } else void playFutures();
  void hangPictures(session, cards);
  bindFrontMenu(root, session, {
    onNew: () => {
      draft = { name: VILLAGE_NAME, context: "balanced" };
      view = "setup";
      draw(session);
    },
  });
}
const LEGACIES = [
  ["balanced", ["Yol kavşağı", "Crossroads", "Skrzyżowanie dróg"], ["Dengeli başlangıç", "A balanced start", "Równy start"]],
  ["industry", ["Sanayi mirası", "Industrial legacy", "Dziedzictwo przemysłu"], ["Üretim +12, kirlilik +8, kimlik −4", "Production +12, pollution +8, identity −4", "Produkcja +12, zanieczyszczenie +8, tożsamość −4"]],
  ["rural", ["Tarım havzası", "Farming basin", "Zagłębie rolnicze"], ["Tarım +12, su −8, iş −3", "Farming +12, water −8, jobs −3", "Rolnictwo +12, woda −8, praca −3"]],
];
function drawSetup(session) {
  preview++;
  const show = () => {
    const s = createTown(draft);
    showPlate(draft.name.trim() || " ", population(s));
    village.show(pictureOf(s, { hour: "morning" }), { fade: 450, film: 1.4 });
    showCaption(monthLine(1));
  };
  root.innerHTML = `<main class="game-root opening is-setup"><div class="opening-view" id="opening-view"></div><section class="setup-shell"><h1>${T("Köyü devral", "Take over the village", "Obejmij wieś")}</h1><label for="town-name">${t("Köyün adı", "Village name")}</label><input id="town-name" maxlength="30" autocomplete="off" value="${h(draft.name)}"><fieldset><legend>${t("Devraldığın miras", "The legacy you inherit")}</legend>${LEGACIES.map(([id, name, what]) => `<label class="legacy"><input type="radio" name="town-context" value="${id}" ${draft.context === id ? "checked" : ""}><span><strong>${h(say(name))}</strong><small>${h(say(what))}</small></span></label>`).join("")}</fieldset><p class="setup-summary">${T("900 kişi, 1.600.000 TL bütçe, 400.000 TL borç. 24 ayın ve her ay 10 birimlik saha kapasiten var.", "900 people, 1,600,000 TL in the purse, 400,000 TL of debt. You have 24 months and 10 points of field capacity in each.", "900 mieszkańców, 1 600 000 TL w kasie, 400 000 TL długu. Masz 24 miesiące i co miesiąc 10 punktów pracy.")}</p><div class="setup-actions"><button type="button" id="cancel-setup">${T("Geri", "Back", "Wstecz")}</button><button type="button" id="confirm-start" class="primary" ${draft.name.trim() ? "" : "disabled"}>${T("Yönetimi devral", "Take office", "Obejmij urząd")}</button></div></section></main>`;
  mount(root.querySelector("#opening-view"));
  village.setPins([]);
  village.lookAt("setup", 2.4);
  watchFrames(".setup-shell");
  gallery++;
  show();
  let typing = 0;
  root.querySelector("#town-name").addEventListener("input", (e) => {
    draft.name = e.target.value;
    root.querySelector("#confirm-start").disabled = !draft.name.trim();
    showPlate(draft.name.trim() || " ", 900);
    clearTimeout(typing);
    typing = setTimeout(show, 450);
  });
  for (const option of root.querySelectorAll('[name="town-context"]'))
    option.addEventListener("change", () => {
      draft.context = option.value;
      show();
    });
  root.querySelector("#cancel-setup").addEventListener("click", () => {
    clearTimeout(typing);
    session.cancelNew();
    view = "menu";
    draw(session);
  });
  root.querySelector("#confirm-start").addEventListener("click", () => {
    clearTimeout(typing);
    if (draft.name.trim()) session.commitNew({ factory: () => createTown(draft) });
  });
}

/* ---- the game ---- */
// Which app is on the screen is not part of the save.
const PHONE_AWAY = { open: false, app: null, note: "" };
let phone = PHONE_AWAY;
/** Moving around inside the phone changes nothing in the village. */
function showPhone(next) {
  phone = { ...PHONE_AWAY, ...next };
  live.render();
  root.querySelector(phone.open ? "#town-phone button" : "#phone-open")?.focus({ preventScroll: true });
}
function bindPhone() {
  const shell = root.querySelector("#town-phone");
  shell.addEventListener("click", (e) => {
    const app = e.target.closest("[data-app]");
    if (app) return showPhone({ open: true, app: app.dataset.app || null });
    if (e.target.closest("[data-phone-close]") || e.target === shell) showPhone(PHONE_AWAY);
  });
}
document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape" || !phone.open || !live?.state) return;
  e.preventDefault();
  const up = phone.app?.includes(":") ? phone.app.split(":")[0] : null;
  showPhone(phone.app ? { open: true, app: up } : PHONE_AWAY);
});
/** Writes the phone anew where the reader was, and puts the village out of reach behind it. */
function drawPhone(s) {
  const shell = root.querySelector("#town-phone"),
    old = shell.querySelector(".phone-screen"),
    at = old?.dataset.at === (phone.app || "home") ? old.scrollTop : 0;
  shell.innerHTML = phone.open ? phoneHtml(s, phone.app, phone.note) : "";
  if (at) shell.querySelector(".phone-screen").scrollTop = at;
  for (const el of shell.parentElement.children) if (el !== shell) el.inert = phone.open;
}
/** What a decision made on the phone brought, said on the phone: the village behind it is covered. */
function phoneNews(command, spent, lines) {
  const [kind, id] = command.split("@")[0].split(":");
  if (kind === "ticket") {
    const won = live.state.budget - spent.budget + spent.cost;
    return won > 0 ? T(`Bilet kazandı: ${lira(won)} TL.`, `The ticket won ${lira(won)} TL.`, `Los wygrał ${lira(won)} TL.`) : T("Bilet boş çıktı.", "The ticket won nothing.", "Los był pusty.");
  }
  const money = live.state.budget - spent.budget,
    said = lines.map((line) => line.text);
  if (money) said.unshift(`${T("Kasa", "Purse", "Kasa")} ${money > 0 ? "+" : "−"}${lira(Math.abs(money))} TL`);
  return said.join(", ") || T("Yapıldı.", "Done.", "Zrobione.");
}
function openPlace(id, request = null) {
  if (!live?.state) return;
  const s = live.state;
  s.ui.place = id;
  if (s.ui.screen === "place") live.render();
  else live.setUI("screen", "place");
  reveal(request ? root.querySelector(`[data-request="${request}"]`) : null);
}
/** The goal beside the months opens the full list of what the best ending asks for. */
function openGoals(s) {
  if (s.ended) return void live.setUI("screen", "report");
  if (s.ui.screen !== "center") live.setUI("screen", "center");
  reveal(root.querySelector("#town-goals"));
}
/** Shows the panel from its top, or from one request in it. */
function reveal(target = null) {
  const scroller = root.querySelector("#town-scroll");
  if (!scroller) return;
  setSheet("half", "low");
  if (target) target.scrollIntoView({ block: "start", behavior: still() ? "auto" : "smooth" });
  else scroller.scrollTop = 0;
}
/* On a phone the panel is a sheet: low, half or full. */
const SHEETS = ["low", "half", "full"];
function setSheet(to, only = null) {
  const town = root.querySelector(".town-root");
  if (!town || (only && town.dataset.sheet !== only)) return;
  town.dataset.sheet = to;
  root.querySelector("#desk-grip")?.setAttribute("aria-expanded", String(to === "full"));
}
function bindSheet() {
  const grip = root.querySelector("#desk-grip"),
    desk = root.querySelector("#town-desk"),
    town = root.querySelector(".town-root");
  let from = null;
  grip.addEventListener("pointerdown", (e) => {
    from = { y: e.clientY, tall: desk.offsetHeight, moved: 0 };
    grip.setPointerCapture?.(e.pointerId);
  });
  grip.addEventListener("pointermove", (e) => {
    if (!from) return;
    const d = from.y - e.clientY;
    from.moved = Math.max(from.moved, Math.abs(d));
    if (from.moved < 6) return;
    desk.style.transition = "none";
    desk.style.height = `${Math.max(64, Math.min(innerHeight * 0.9, from.tall + d))}px`;
  });
  const drop = (e) => {
    if (!from) return;
    const { moved } = from,
      tall = desk.offsetHeight / innerHeight;
    from = null;
    desk.style.transition = desk.style.height = "";
    if (moved < 6 || e.type !== "pointerup") return;
    setSheet(tall < 0.26 ? "low" : tall < 0.62 ? "half" : "full");
    grip.dataset.dragged = "1";
  };
  grip.addEventListener("pointerup", drop);
  grip.addEventListener("pointercancel", drop);
  grip.addEventListener("click", () => {
    if (grip.dataset.dragged) return void delete grip.dataset.dragged;
    setSheet(SHEETS[(SHEETS.indexOf(town.dataset.sheet) + 1) % 3]);
  });
}
/** The button for the other parts shows the part that is open. */
function dressMore(more) {
  if (!more) return;
  const open = root.querySelector(".nav-secondary .is-active"),
    name = open?.querySelector("span").textContent || "";
  more.setAttribute("aria-label", more.textContent.trim());
  more.innerHTML = open ? `${open.querySelector("svg").outerHTML}<span>${h(name)}</span>` : `${MORE}<span>${T("Diğer", "More", "Więcej")}</span>`;
}
/** The first month shows the way in three short steps; whoever has taken one sees the next. */
let doorOpened = false;
function drawCoach(s) {
  const el = root.querySelector("#town-coach");
  if (s.ui.screen === "place") doorOpened = true;
  el.hidden = s.completedMonths > 0 || s.month > 1 || Boolean(s.ended);
  if (el.hidden) return void (el.innerHTML = "");
  const step = s.used.length ? 2 : doorOpened ? 1 : 0,
    words = [
      T("Haritada bir binaya dokun: durumunu ve oradaki kişiyi gör.", "Tap a building on the map: see its condition and who works there.", "Dotknij budynku na mapie: zobaczysz jego stan i kto tam pracuje."),
      T("Şimdi bir iş ya da talep seç. Her iş kapasite ve para ister.", "Now choose a job or answer a request. Each takes capacity and money.", "Teraz wybierz pracę albo prośbę. Każda kosztuje punkty pracy i pieniądze."),
      T("Hazır olunca “Ayı kapat” de. Kim kalıyor, kim gidiyor göreceksin.", "When you are ready, press “Close the month” and see who stays and who leaves.", "Gdy będziesz gotowy, wybierz „Zamknij miesiąc” i zobacz, kto zostaje, a kto odchodzi."),
    ][step];
  const html = `<b>${step + 1}/3</b><p>${h(words)}</p>`;
  if (el.innerHTML !== html) el.innerHTML = html;
}
let lastState = null,
  lastScreen = "";
/** The page is written anew after every decision; whoever works with the keyboard stays where they were. */
const HOLDS = ["app", "command", "screen", "placeCard", "listen", "look", "saveSlot", "loadSlot"];
function heldPlace() {
  const at = document.activeElement;
  if (!at || at === document.body || !root.contains(at)) return () => {};
  const key = HOLDS.find((k) => at.dataset[k] !== undefined),
    name = key && `data-${key.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}`,
    same = at.id ? `#${CSS.escape(at.id)}` : key ? `[${name}="${CSS.escape(at.dataset[key])}"]` : "",
    onDesk = Boolean(at.closest("#town-scroll")),
    onPhone = Boolean(at.closest("#town-phone"));
  return () => {
    if (document.activeElement && document.activeElement !== document.body) return;
    const next = same && [...(onPhone ? root.querySelector("#town-phone") : root).querySelectorAll(same)].find((el) => !el.disabled && el.checkVisibility?.() !== false);
    (next || (onDesk ? root.querySelector("#town-scroll") : onPhone ? root.querySelector(".phone-screen") : null))?.focus({ preventScroll: true });
  };
}
function drawGame(session) {
  const back = heldPlace();
  const s = session.state,
    fresh = s !== lastState,
    month = s.month,
    screen = `${s.ui.screen}:${s.ui.screen === "place" ? s.ui.place : ""}`,
    moved = !fresh && screen !== lastScreen;
  preview++;
  if (fresh) {
    phone = PHONE_AWAY;
    doorOpened = false;
    looking = null;
    seen = { key: "", done: -1, state: null };
  }
  if (s.ui.screen !== "history") stopLooking();
  lastState = s;
  lastScreen = screen;
  const stage = TOWN_STAGES.find((x) => x.id === s.progression.stage);
  if (!root.querySelector(".town-root")) {
    bare = false;
    root.innerHTML = `<main class="game-root town-root" data-sheet="half"><div class="town-view" id="town-view"></div><div class="finale-title" id="finale-title" aria-hidden="true" hidden></div><div class="town-head" id="town-head"></div><div class="town-rail" id="town-rail"></div><div class="town-dock" id="town-dock"></div><div class="town-phone" id="town-phone"></div><aside class="town-desk" id="town-desk"><button type="button" class="desk-grip" id="desk-grip" aria-expanded="false" aria-label="${T("Paneli büyüt ya da küçült", "Make the panel larger or smaller", "Powiększ lub zmniejsz panel")}"></button><section class="town-content" id="town-scroll" tabindex="-1"><p class="notice" role="status"></p><div class="coach" id="town-coach" role="status" hidden></div><div id="town-panel"></div><div id="town-help"></div><details class="town-feed" id="town-feed" open></details><footer>© 2026 TarikLab, Tarık Halil Ayaz</footer></section><div class="desk-foot" id="desk-foot"></div></aside><button type="button" class="watch-back" id="watch-back">${TOOL_ICONS.back}<span>${T("Köy defterine dön", "Back to the desk", "Wróć do panelu")}</span></button></main>`;
    bindSheet();
    bindPhone();
    root.querySelector("#watch-back").addEventListener("click", () => setBare(false));
    root.querySelector("#town-dock").addEventListener("click", (e) => {
      const now = live?.state;
      if (!now) return;
      if (e.target.closest("#back-today")) return leaveAlbum(now);
      if (e.target.closest("[data-goal]")) return openGoals(now);
      const month = e.target.closest("[data-look]");
      if (month) lookAt(now, Number(month.dataset.look));
    });
  }
  const town = root.querySelector(".town-root");
  town.dataset.part = s.ui.screen;
  town.classList.toggle("is-ended", Boolean(s.ended));
  root.querySelector("#town-head").innerHTML = `<header class="topbar town-command"><a class="town-command__back" href="/" aria-label="${t("Oyunlar", "Games")}">←<span> ${t("Oyunlar", "Games")}</span></a><div class="town-command__identity"><h1>${h(s.name)}</h1><span>${h(s.ended ? T("Görev bitti", "Term over", "Koniec kadencji") : monthName(s.month))}</span><b><i>${T("Ay", "Month", "Miesiąc")}</i> ${s.month}/24</b></div><dl class="town-command__metrics${Math.max(Math.abs(s.budget), s.debt) >= 1e5 ? " is-long" : ""}"><div class="is-budget"><dt>${T("Bütçe", "Budget", "Budżet")}</dt><dd>${lira(s.budget)}<i> TL</i></dd></div><div class="is-people"><dt>${T("Nüfus", "People", "Ludność")}</dt><dd>${number(population(s))}</dd></div><div class="is-debt"><dt>${T("Borç", "Debt", "Dług")}</dt><dd>${lira(s.debt)}<i> TL</i></dd></div><div class="is-capacity"><dt>${T("Kapasite", "Capacity", "Praca")}</dt><dd>${s.capacityUsed || 0}/${s.capacityMax || 10}${capacityCells(s)}</dd></div></dl><div class="topbar__tools">${savePanel(session)}${phoneButton(s)}<button type="button" class="tool" id="town-menu" title="${t("Menü", "Menu")}">${TOOL_ICONS.menu}<span>${t("Menü", "Menu")}</span></button></div></header>`;
  // The save window names the village and its month, not only a number.
  for (const slot of root.querySelectorAll("#town-head [data-load-slot]")) {
    const kept = session.slotState(Number(slot.dataset.loadSlot));
    slot.innerHTML = `<b>${h(saveName(slot.dataset.loadSlot))}</b> <span>${h(kept ? `${kept.name}, ${howFar(kept)}` : howFar(kept))}</span>`;
  }
  // At the end the way on is the menu; there is no month left to close.
  root.querySelector("#desk-foot").innerHTML = s.ended
    ? `<button type="button" id="town-again">${T("Menüye dön", "Back to the menu", "Wróć do menu")}</button><button type="button" id="town-advance" disabled hidden>${T("Tamamlandı", "Complete", "Zakończone")}</button>`
    : `<button type="button" id="town-advance" class="primary"><span class="long">${T("Ayı kapat", "Close the month", "Zamknij miesiąc")}</span><span class="short">${T("Ayı kapat", "Close", "Zamknij")}</span></button>`;
  root.querySelector("#town-rail").innerHTML = `<nav class="town-nav" aria-label="${t("Köy bölümleri", "Village sections")}">${navButtons(s)}</nav>`;
  drawDock(s);
  const farewell = root.querySelector("#finale-title"),
    ending = s.ended && s.ui.screen === "report";
  farewell.hidden = !ending;
  farewell.innerHTML = ending ? endingTitle(s) : "";
  // An ordinary save is not news; one that failed is.
  const routine = /^(Slot \d (kaydedildi|yüklendi)|(Saved to|Loaded) slot \d)\.$/.test(session.notice),
    notice = root.querySelector(".notice");
  notice.textContent = session.notice;
  notice.classList.toggle("is-routine", routine || !session.notice);
  notice.classList.toggle("is-bad", /yazılamadı|silinemedi|bozuk|failed|corrupt|Could not/.test(session.notice));
  drawCoach(s);
  root.querySelector("#town-panel").innerHTML = townPanel(s);
  root.querySelector("#town-help").innerHTML = help();
  drawPhone(s);
  const feed = root.querySelector("#town-feed"),
    told = s.ui.screen === "history" ? "" : history(s);
  feed.hidden = !told;
  feed.innerHTML = `<summary>${T("Son olanlar", "Latest", "Ostatnio")} <small>${h(tr(stage.label))}</small></summary>${told}`;
  mount(root.querySelector("#town-view"));
  if (s.ui.screen === "people" || s.ui.screen === "place" || phone.open)
    root.querySelectorAll('#town-panel [data-command^="talk:"], #town-phone [data-command^="talk:"]').forEach((talk) => {
      const id = talk.dataset.command.slice(5);
      if (!NPCS.some((d) => d.id === id)) return;
      talk.insertAdjacentHTML("afterend", listenBlock(s, id));
    });
  root.querySelectorAll("[data-listen]").forEach((b) => b.addEventListener("click", () => listenTo(session, b.dataset.listen)));
  root
    .querySelectorAll("[data-screen]")
    .forEach((b) =>
      b.addEventListener("click", () => {
        // A phone button that opens a page puts the phone away.
        if (b.closest("#town-phone")) phone = PHONE_AWAY;
        session.setUI("screen", b.dataset.screen);
      }),
    );
  root
    .querySelectorAll("[data-place-card]")
    .forEach((b) =>
      b.addEventListener("click", () => {
        if (b.closest("#town-phone")) phone = PHONE_AWAY;
        openPlace(b.dataset.placeCard);
      }),
    );
  root
    .querySelectorAll("[data-command]")
    .forEach((b) =>
      b.addEventListener("click", (e) => {
        if (!meant(e)) return;
        const onPhone = Boolean(b.closest("#town-phone")),
          answers = b.dataset.command.startsWith("event:"),
          before = structuredClone(session.state),
          spent = session.state.used.length;
        session.act(`${b.dataset.command}@${month}`);
        changedAt = performance.now();
        if (session.state?.used.length > spent) {
          const { place, mood, lines } = deedOf(b.dataset.command, before, session.state);
          if (onPhone) {
            const cost = actionInfo(before, b.dataset.command).cost;
            phone = { ...phone, note: phoneNews(b.dataset.command, { budget: before.budget, cost }, lines) };
            drawGame(session);
          }
          // Nobody talks into it.
          village.speak(null);
          hush = Math.max(hush, performance.now() + 5000);
          village.deed(place, mood, lines.map((line) => `<b class="${line.good ? "is-good" : "is-bad"}">${h(line.text)}</b>`).join(""));
        }
        // An answered request leaves the page; what is left starts at its top.
        if (answers && !onPhone) reveal();
      }),
    );
  root.querySelector("#town-advance").addEventListener("click", (e) => {
    if (!meant(e, true)) return;
    session.act(`advance@${month}`);
    changedAt = closedAt = performance.now();
    // The village is where a month passes; the numbers wait beside it.
    root.querySelector("#town-scroll").scrollTop = 0;
    setSheet("half", "full");
  });
  root.querySelector("#town-watch")?.addEventListener("click", () => {
    phone = PHONE_AWAY;
    drawPhone(s);
    setBare(true);
  });
  root.querySelector("#phone-open").addEventListener("click", () => showPhone({ open: true }));
  root.querySelector("#town-again")?.addEventListener("click", () => root.querySelector("#town-menu").click());
  root.querySelector("#town-menu").addEventListener("click", () => {
    if (!session.save()) return;
    // The village stays where it is; only the desk goes away.
    turning++;
    stopLooking();
    bare = false;
    chapter.classList.remove("is-on");
    openGame();
  });
  root.querySelectorAll("#film-open").forEach((b) => b.addEventListener("click", () => openFilm(s)));
  if (s.ui.screen === "history") bindAlbum(s);
  bindSavePanel(root, session);
  compactNavigation(root.querySelector(".town-nav"), T("Diğer", "More", "Więcej"));
  dressMore(root.querySelector(".nav-more"));
  // The camera leans towards what the open part is about; a passing month has a flight of its own.
  if (fresh || moved) village.lookAt(placeOnScreen(s), fresh ? 3 : 1.8);
  syncVillage(s);
  watchFrames("#town-head", "#town-desk", "#town-dock", "#town-rail", "#finale-title");
  // Taps meant for the menu end here.
  if (fresh) changedAt = performance.now() - PAUSE;
  if (moved) reveal();
  back();
}
function draw(session) {
  live = session;
  if (session.state) {
    view = "menu";
    return drawGame(session);
  }
  lastState = null;
  return view === "setup" ? drawSetup(session) : drawMenu(session);
}
// Names inside a sentence need the Polish dictionary before the sentence is written.
const polish = () => {
  if (reader() === "pl") window.tlabPlBody?.ready?.().then(() => live?.render());
};
document.addEventListener("tlab-language", polish);
let sitting = 0;
/** Opens the menu on the saves as they are. The way back from the game leads here as well: a new sitting, the same page. */
function openGame() {
  const mine = ++sitting;
  bootGame("son-kasaba", (session) => mine === sitting && draw(session), {
    create: () => createTown(),
    normalize: normalizeTown,
    applyAction: (_id, s, a) => applyTownAction(s, a),
    safe: true,
  });
}
openGame();
polish();
