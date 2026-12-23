import { NAVIGATION_GROUPS, NAVIGATION_ITEMS } from "./navigation.js?v=10";
import { ikon } from "../ekran/ikon.js?v=10";
// Preferences are presentation-only and never enter a life save or its backup.
const KEY = "tariklab.tc-sim.ui.v2";
export function readPreferences(storage) {
  try {
    const value = JSON.parse(storage.getItem(KEY) || "{}");
    if (!value || typeof value !== "object" || Array.isArray(value)) return {};
    return { collapsed: value.collapsed === true, remember: value.remember === true,
      lastView: typeof value.lastView === "string" ? value.lastView : "dashboard",
      panels: value.panels && typeof value.panels === "object" && !Array.isArray(value.panels) ? value.panels : {} };
  } catch { return {}; }
}
export function writePreference(storage, patch) {
  try { storage.setItem(KEY, JSON.stringify({ ...readPreferences(storage), ...patch })); } catch { /* Storage denial must not prevent playing. */ }
}
const copy = {
  tr: { menu: "Menü", collapse: "Menüyü daralt", expand: "Menüyü genişlet", search: "Bölüm ara", empty: "Eşleşen bölüm yok", offline: "Çevrimdışısın. Bu cihazdaki kayıtla oynuyorsun.", groups: ["Para", "İnsanlar", "Beden", "İş ve okul", "Ev ve şehir", "Geçmiş", "Ayarlar"], close: "Menüyü kapat", help: "Nasıl oynanır?", save: "Kaydet", title: "Başlangıç ekranı", fresh: "Yeni oyun", slot: "Kayıt yeri", language: "Dil" },
  en: { menu: "Menu", collapse: "Collapse menu", expand: "Expand menu", search: "Find a section", empty: "No matching section", offline: "You are offline and playing with the save on this device.", groups: ["Money", "People", "Body", "Work and school", "Home and city", "The past", "Settings"], close: "Close menu", help: "How to play?", save: "Save", title: "Title screen", fresh: "New game", slot: "Slot", language: "Language" },
  pl: { menu: "Menu", collapse: "Zwiń menu", expand: "Rozwiń menu", search: "Znajdź sekcję", empty: "Brak pasującej sekcji", offline: "Jesteś offline i grasz na zapisie z tego urządzenia.", groups: ["Pieniądze", "Ludzie", "Ciało", "Praca i szkoła", "Dom i miasto", "Przeszłość", "Ustawienia"], close: "Zamknij menu", help: "Jak grać?", save: "Zapisz", title: "Ekran startowy", fresh: "Nowa gra", slot: "Zapis", language: "Język" },
};
/** Short names for the menu, the tabs and the bottom bar: [icon, tr, en, pl]. */
export const SECTIONS = {
  dashboard: ["ev", "Ev", "Home", "Dom"], decisions: ["tamam", "Kararlar", "Decisions", "Decyzje"], inbox: ["mesaj", "Gelenler", "Inbox", "Odebrane"], character: ["kisi", "Sen", "You", "Ty"], calendar: ["takvim", "Takvim", "Calendar", "Kalendarz"], goals: ["hedef", "Hedefler", "Goals", "Cele"], saves: ["kayit", "Kayıtlar", "Saves", "Zapisy"],
  finance: ["para", "Paran", "Money", "Finanse"], banks: ["banka", "Bankalar", "Banks", "Banki"], emlak: ["araba", "Araç ve eşya", "Belongings", "Rzeczy"], market: ["poset", "Çarşı", "Market", "Sklep"],
  people: ["insanlar", "Çevren", "People", "Znajomi"], relationships: ["kalp", "Yakınların", "Loved ones", "Bliscy"], body: ["nabiz", "Beden", "Body", "Ciało"], career: ["is", "İş", "Work", "Praca"], education: ["okul", "Okul", "School", "Szkoła"],
  home: ["anahtar", "Konut", "Housing", "Mieszkanie"], city: ["harita", "Şehir", "City", "Miasto"], history: ["gecmis", "Olaylar", "Events", "Wydarzenia"], yearbook: ["kitap", "Yıllar", "Years", "Lata"], settings: ["ayar", "Ayarlar", "Settings", "Ustawienia"],
};
const LANG = { tr: 1, en: 2, pl: 3 };
export const sectionName = (view, language = "tr") => SECTIONS[view]?.[LANG[language] || 1] || view;
/** Five areas; everything else lives in the menu. */
export const AREAS = [["dashboard", "decisions", "home", "city"], ["career", "education"], ["people", "relationships"], ["finance", "banks", "market", "emlak"], ["character", "body", "goals", "calendar", "inbox", "history", "yearbook"]];
export const areaOf = (view) => AREAS.find((list) => list.includes(view)) || [];
const PRIMARY = ["dashboard", "decisions", "inbox", "calendar", "character", "goals"];
const navItem = (view, active, language, badge = "") => `<button type="button" class="nav-item ${view === active ? "is-active" : ""}" data-view="${view}"${view === active ? ' aria-current="page"' : ""}>${ikon(SECTIONS[view][0])}<span class="nav-label">${sectionName(view, language)}</span>${badge}</button>`;

/** The whole menu as markup: on wide screens a rail, on phones a sheet behind one button. */
export function renderNavigation(view, { language = "tr", badges = {}, slot = 1, saveStatus = "", ended = false } = {}) {
  const l = copy[language] || copy.tr, item = (id) => navItem(id, view, language, badges[id] ? `<b class="nav-badge">${badges[id]}</b>` : "");
  return `<button type="button" class="nav-more" id="nav-more" aria-controls="life-navigation-body" aria-expanded="false">${ikon("menu")}<span>${l.menu}</span></button>
    <div class="nav-secondary" id="life-navigation-body">
      ${ended ? "" : `<label class="life-nav-search">${ikon("ara")}<input type="search" autocomplete="off" placeholder="${l.search}" aria-label="${l.search}"></label>
      <div class="nav-primary">${PRIMARY.map(item).join("")}</div>
      ${NAVIGATION_GROUPS.map((ids, index) => `<details class="nav-category" data-ui-panel="navigation:${index}"><summary class="${ids.includes(view) ? "is-current-category" : ""}"><span>${l.groups[index]}</span>${ikon("asagi")}</summary>${(index === 6 ? [...ids, "saves"] : ids).map(item).join("")}</details>`).join("")}
      <p class="empty" data-nav-empty hidden>${l.empty}</p>`}
      <div class="save-area"><button class="nav-item" id="help-open" aria-haspopup="dialog">${ikon("yardim")}<span class="nav-label">${l.help}</span></button><button class="nav-item" id="save-game">${ikon("kayit")}<span class="nav-label">${l.save}</span></button><button class="nav-item" id="main-menu">${ikon("cikis")}<span class="nav-label">${l.title}</span></button><button class="nav-item nav-danger" id="new-game">${ikon("cop")}<span class="nav-label">${l.fresh}</span></button>
        <p class="save-line"><span class="slot-mini">${l.slot} ${slot}</span> <span class="save-status" role="status">${saveStatus}</span></p>
        <div class="life-languages" role="group" aria-label="${l.language}">${["tr", "en", "pl"].map((id) => `<button type="button" class="${id === language ? "is-on" : ""}" data-language="${id}" aria-pressed="${id === language}">${id.toUpperCase()}</button>`).join("")}</div></div>
    </div>`;
}
/** Four areas one thumb away; a wide screen has room for the fifth. The last place belongs to the menu button. */
export function renderAreaBar(view, language = "tr", badges = {}) {
  const icons = ["ev", "is", "insanlar", "para", "kisi"], names = { tr: ["Ev", "İş", "İnsanlar", "Para", "Sen"], en: ["Home", "Work", "People", "Money", "You"], pl: ["Dom", "Praca", "Ludzie", "Pieniądze", "Ty"] }[language] || [];
  return `<nav class="alt-bar" aria-label="${{ en: "Main areas", pl: "Główne obszary" }[language] || "Ana bölümler"}">${AREAS.map((list, i) => `<button type="button" data-view="${list[0]}" class="${i === 4 ? "genis " : ""}${list.includes(view) ? "is-on" : ""}"${view === list[0] ? ' aria-current="page"' : ""}>${ikon(icons[i])}<span>${names[i]}</span>${badges[list[0]] ? '<i class="nokta"></i>' : ""}</button>`).join("")}</nav>`;
}
/** Neighbouring screens of the same area, above the content. */
export function renderTabs(view, language = "tr") {
  const list = areaOf(view);
  return list.length < 2 ? "" : `<nav class="sekmeler" aria-label="${{ en: "In this area", pl: "W tej części" }[language] || "Bu bölümde"}">${list.map((id) => `<button type="button" data-view="${id}" class="${id === view ? "is-on" : ""}"${id === view ? ' aria-current="page"' : ""}>${sectionName(id, language)}</button>`).join("")}</nav>`;
}

export function restoreLastView(storage, valid) {
  const p = readPreferences(storage);
  return p.remember && valid(p.lastView) ? p.lastView : "dashboard";
}
let disposeShell = () => {};
let toggleShell = () => {};
let returnToHelp = false;
export function resetLifeShell() { disposeShell(); }
export const toggleMenu = () => toggleShell();
export function bindLifeShell(root, view, language = "tr", storage = window.localStorage) {
  if (!root?.querySelector) return;
  disposeShell();
  const l = copy[language] || copy.tr, preferences = readPreferences(storage), doc = root.ownerDocument;
  writePreference(storage, { lastView: view });
  // The persistent language host is only used on the title and setup screens.
  const languageHost = doc.querySelector("#tc-sim-language"); if (languageHost) languageHost.hidden = true;
  // Strips that scroll sideways open with the chosen one in sight.
  for (const tab of root.querySelectorAll?.(".sekmeler .is-on, .market-shelves .is-active") || []) { const strip = tab.parentElement; strip.scrollLeft += tab.getBoundingClientRect().left - strip.getBoundingClientRect().left - (strip.clientWidth - tab.offsetWidth) / 2; }
  const nav = root.querySelector(".side-nav"), frame = root.querySelector(".game-frame"), content = nav?.querySelector(".nav-secondary"), toggle = nav?.querySelector(".nav-more");
  if (!nav || !frame || !content || !toggle) return;
  const element = (tag, className, text) => { const el = doc.createElement(tag); if (className) el.className = className; if (text) el.textContent = text; return el; };
  nav.classList.add("life-navigation");
  const breakpoint = window.matchMedia("(max-width: 999px)"), groups = [...nav.querySelectorAll(".nav-category")];
  let mobile = breakpoint.matches, open = false;
  const startsOpen = (group, index) => preferences.panels?.[group.dataset.uiPanel] ?? (mobile || index === 0 || group.querySelector('[aria-current="page"]') !== null);
  groups.forEach((group, index) => { group.open = startsOpen(group, index); });
  const checkbox = root.querySelector("[data-remember-screen]");
  if (checkbox) { checkbox.checked = preferences.remember === true; checkbox.addEventListener("change", () => writePreference(storage, { remember: checkbox.checked, lastView: view })); }
  const backdrop = element("button", "life-nav-backdrop"); backdrop.type = "button"; backdrop.setAttribute("aria-label", l.close); backdrop.tabIndex = -1; backdrop.hidden = true; frame.append(backdrop);
  const behind = [...root.querySelectorAll(".game-topbar, .workspace, .management-deck, .alt-bar, .game-footer")];
  function setOpen(next) {
    open = next; nav.dataset.layout = mobile ? "mobile" : "desktop";
    nav.classList.toggle("is-expanded", next);
    doc.documentElement.classList.toggle("life-nav-open", next);
    toggle.setAttribute("aria-expanded", String(next)); toggle.setAttribute("aria-label", next ? l.close : l.menu);
    content.hidden = !next; backdrop.hidden = !next;
    behind.forEach((el) => { el.inert = next; });
  }
  setOpen(open);
  toggleShell = () => setOpen(!open);
  const resizeNavigation = (event) => { mobile = event.matches; setOpen(false); };
  breakpoint.addEventListener("change", resizeNavigation);
  const onKey = (event) => {
    if (event.key === "Escape" && open && !doc.querySelector('[aria-modal="true"]')) { event.preventDefault(); setOpen(false); toggle.focus(); }
    if (open && event.key === "Tab") {
      const focusable = [...nav.querySelectorAll("button, input, summary")].filter((el) => el.getClientRects().length && !el.disabled);
      const first = focusable[0], last = focusable.at(-1);
      if (event.shiftKey && doc.activeElement === first) { event.preventDefault(); last.focus(); }
      if (!event.shiftKey && doc.activeElement === last) { event.preventDefault(); first.focus(); }
    }
  };
  doc.addEventListener("keydown", onKey);
  disposeShell = () => { breakpoint.removeEventListener("change", resizeNavigation); doc.removeEventListener("keydown", onKey); doc.documentElement.classList.remove("life-nav-open"); toggleShell = () => {}; };
  backdrop.addEventListener("click", () => { setOpen(false); toggle.focus(); });
  const search = nav.querySelector(".life-nav-search input"), empty = nav.querySelector("[data-nav-empty]"), primary = nav.querySelector(".nav-primary"), foot = nav.querySelector(".save-area");
  search?.addEventListener("input", () => {
    const query = search.value.trim().toLocaleLowerCase(language); let count = 0;
    const filter = (button) => { const names = [button.textContent, NAVIGATION_ITEMS.find((i) => i.view === button.dataset.view)?.label || ""].join(" "); button.hidden = !names.toLocaleLowerCase(language).includes(query); if (!button.hidden) count += 1; return !button.hidden; };
    primary.querySelectorAll(".nav-item").forEach(filter);
    groups.forEach((group, index) => {
      const matches = [...group.querySelectorAll(".nav-item")].filter(filter).length;
      group.hidden = Boolean(query) && !matches; group.dataset.searchOpen = query ? "true" : "false";
      group.open = query ? matches > 0 : readPreferences(storage).panels?.[group.dataset.uiPanel] ?? startsOpen(group, index);
    });
    foot.hidden = Boolean(query); empty.hidden = !query || count > 0;
  });
  nav.addEventListener("click", (event) => {
    if (!event.target.closest("[data-view]")) return;
    queueMicrotask(() => { const heading = doc.querySelector(".workspace-head h1"); if (heading) { heading.tabIndex = -1; heading.focus({ preventScroll: true }); } });
  });
  // Open folds stay open: a choice of this browser, never part of a life.
  root.querySelectorAll("details").forEach((panel, index) => {
    if (!panel.dataset.uiPanel) panel.dataset.uiPanel = `${view}:detail:${panel.closest("[data-game-bank-account]")?.dataset.gameBankAccount || ""}:${panel.className}:${index}`;
    const key = panel.dataset.uiPanel;
    if (typeof preferences.panels?.[key] === "boolean") panel.open = preferences.panels[key];
    panel.querySelector("summary")?.addEventListener("click", (event) => {
      if (!panel.isConnected || panel.dataset.searchOpen === "true") return;
      writePreference(storage, { panels: Object.fromEntries(Object.entries({ ...readPreferences(storage).panels, [key]: event.defaultPrevented ? panel.open : !panel.open }).slice(-160)) });
    });
  });
  root.querySelector("#help-open")?.addEventListener("click", () => { returnToHelp = true; });
  const modal = root.querySelector(".help-card, .event-card, .kagit-kart, .person-detail.is-open");
  if (modal) {
    const modalButtons = () => [...modal.querySelectorAll("button:not(:disabled), a[href], input, select, summary")].filter((el) => el.getClientRects().length);
    if (!modal.contains(doc.activeElement)) queueMicrotask(() => { modal.tabIndex = -1; modal.focus({ preventScroll: true }); });
    modal.addEventListener("keydown", (event) => { const list = modalButtons(); if (event.key === "Tab") { if (event.shiftKey && (doc.activeElement === list[0] || doc.activeElement === modal)) { event.preventDefault(); list.at(-1)?.focus(); } else if (!event.shiftKey && doc.activeElement === list.at(-1)) { event.preventDefault(); list[0]?.focus(); } } });
    // A person's sheet lies inside the page, so everything around it rests instead of the whole page.
    root.querySelectorAll(modal.closest(".workspace") ? ".game-topbar, .side-nav, .alt-bar, .sekmeler, .workspace-head, .people-directory" : ".game-topbar, .workspace, .side-nav, .management-deck, .alt-bar").forEach((el) => { el.inert = true; });
  } else if (returnToHelp) { returnToHelp = false; queueMicrotask(() => (mobile ? toggle : doc.querySelector("#help-open"))?.focus({ preventScroll: true })); }
  if (navigator.onLine === false) { const offline = element("p", "life-offline", l.offline); offline.setAttribute("role", "status"); root.querySelector(".game-topbar")?.after(offline); }
}
