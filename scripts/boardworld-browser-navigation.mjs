/** Drive the real navigation controls in current and frozen released clients. */
import assert from "node:assert/strict";

// Where a page lies: three areas of their own, and the phone with everything else.
const areaFor = {
  board: "board",
  dashboard: "dashboard", life: "dashboard", goals: "dashboard", expansion: "dashboard", bag: "dashboard",
  work: "work", enterprise: "work", study: "work", projects: "work",
};
const PHONE_APPS = {
  "expansion-world": ["Harita", "Map", "Mapa"], rides: ["Ulaşım", "Transport", "Transport"], people: ["Kişiler", "Contacts", "Kontakty"], stories: ["Hikâyeler", "Stories", "Historie"],
  wallet: ["Banka", "Bank", "Bank"], invest: ["Yatırım", "Invest", "Inwestycje"], shop: ["Alışveriş", "Shopping", "Zakupy"], "expansion-finance": ["Emlak", "Property", "Mieszkania"],
  plan: ["Ajanda", "Schedule", "Plan"], gamble: ["Kumar", "Gambling", "Hazard"], night: ["Yeraltı", "Underworld", "Podziemie"], daramcik: ["Mahalle", "Local life", "Okolica"],
  civic: ["e-Vatandaş", "e-Citizen", "e-Obywatel"], log: ["Günlük", "Journal", "Dziennik"], search: ["Hamle ara", "Find a move", "Znajdź ruch"],
};
// The city table before the phone (2026-12-23): four areas, each with its own row of pages.
const tableAreaFor = {
  dashboard: "dashboard", life: "dashboard", plan: "dashboard", work: "dashboard",
  study: "dashboard", projects: "dashboard", goals: "dashboard", daramcik: "dashboard",
  bag: "dashboard",
  board: "board", stories: "board", log: "board", "expansion-world": "board",
  people: "people", expansion: "people",
  wallet: "wallet", enterprise: "wallet", "expansion-finance": "wallet",
};
const hasPhone = (surface) => surface.locator('.primary-nav [data-tab="phone"]').count();

/** The page or pages of the current client on which a move is offered. */
export function boardworldPagesFor(id) {
  if (/^(buy:|household:buy:)/.test(id)) return ["shop"];
  if (id.startsWith("story:")) return ["stories"];
  if (id.startsWith("underworld:")) return ["night"];
  if (id.startsWith("economy:")) return ["expansion-finance", "enterprise"];
  if (id.startsWith("institution:school:")) return ["civic", "study"];
  if (id.startsWith("institution:")) return ["civic", "life", "wallet"];
  if (/^(district:|world:|travel:|visit:|walk:)/.test(id)) return ["expansion-world", "rides", "work", "life"];
  return ["life", "plan"];
}
/** Whether a page is the one on the screen. */
export const boardworldPageIsOpen = async (surface, id) =>
  Boolean(await surface.locator(id === "board" ? ".game-shell.is-table" : `.sheet-body[data-page="${id}"]`).count());

export async function waitForBoardworldNavigation(surface) {
  await surface.locator(".primary-nav, .game-tabs").waitFor();
}

export async function boardworldTabControl(surface, id) {
  await waitForBoardworldNavigation(surface);
  if (await surface.locator(".game-tabs").count())
    return surface.locator(`.game-tabs [data-tab="${id}"]`);
  // Clients released before the city table kept the bag in a menu of its own.
  if (id === "bag" && (await surface.locator(".utility-nav").count())) {
    const menu = surface.locator(".utility-nav");
    if (!(await menu.locator(`[data-tab="${id}"]`).isVisible()))
      await menu.locator("summary").click();
    return menu.locator(`[data-tab="${id}"]`);
  }
  if (await hasPhone(surface)) {
    // The watch belongs to no area: the strip of needs opens it from everywhere.
    if (id === "watch") return surface.locator(".topbar .needs");
    const area = areaFor[id] ?? (id === "phone" || PHONE_APPS[id] ? "phone" : "");
    assert.ok(area, `known Boardworld destination: ${id}`);
    const button = surface.locator(`.primary-nav [data-tab="${area}"]`);
    if (id === "board" || id === "phone") return button;
    if (area === "phone") {
      // From another app or another area alike: the nav button brings back the home screen.
      if (!(await boardworldPageIsOpen(surface, "phone"))) await button.click();
      return surface.locator(`.phone-apps [data-tab="${id}"]`);
    }
    if ((await button.getAttribute("aria-current")) !== "page") await button.click();
    return surface.locator(`.section-nav > [data-tab="${id}"]`);
  }
  assert.ok(tableAreaFor[id], `known Boardworld destination: ${id}`);
  const primary = surface.locator(`.primary-nav [data-tab="${tableAreaFor[id]}"]`);
  if ((await primary.getAttribute("aria-current")) !== "page") await primary.click();
  // The city area opens on the table: the area button is its own destination and the
  // other city pages are listed in the table's menu.
  if (await surface.locator(".game-shell.is-table").count()) {
    if (id === "board") return primary;
    const menu = surface.locator(".city-menu");
    if (!(await menu.evaluate((fold) => fold.open))) await menu.locator(":scope > summary").click();
  }
  return surface.locator(`.section-nav > [data-tab="${id}"]`);
}

/**
 * A control may wait one tap away: in a closed fold, or in the small district card on a
 * phone. Opens whatever is closed around it by pressing the same summaries a player does.
 */
export async function revealBoardworldControl(locator) {
  const control = locator.first();
  for (let depth = 0; depth < 6; depth++) {
    if (!(await control.count()) || (await control.isVisible())) break;
    const cover = await control.evaluateHandle((el) => {
      const toggle = el.closest(".place-card:not(.is-tall)")?.querySelector(".card-toggle");
      if (toggle?.checkVisibility()) return toggle;
      // The outermost closed fold first. A fold never hides its own summary.
      let outer = null;
      for (let node = el.parentElement; node; node = node.parentElement)
        if (node.matches("details:not([open])") && !node.querySelector(":scope > summary")?.contains(el)) outer = node;
      return outer?.querySelector(":scope > summary") ?? null;
    });
    const press = cover.asElement();
    if (!press) break;
    await press.click();
  }
  return control;
}
export async function clickBoardworldControl(locator) {
  await (await revealBoardworldControl(locator)).click();
}
/** The list of all districts: an app of the phone; before the phone it lay on the table behind one button. */
export async function openBoardworldDistrictList(surface) {
  if ((await hasPhone(surface)) && !(await boardworldPageIsOpen(surface, "expansion-world"))) await openBoardworldTab(surface, "expansion-world");
  await revealBoardworldControl(surface.locator(".world-node"));
  return surface.locator(".world-node");
}
/** Shows a district in the city guide and on the table; nothing is spent by looking. */
export async function chooseBoardworldDistrict(surface, id) {
  if ((await hasPhone(surface)) && (await boardworldPageIsOpen(surface, "board"))) {
    await openBoardworldDistrictList(surface);
    await surface.locator(`[data-world-district="${id}"]`).first().click();
    return openBoardworldTab(surface, "board");
  }
  await clickBoardworldControl(surface.locator(`[data-world-district="${id}"], [data-district="${id}"]`));
}
/** The search for a move by words. */
export async function openBoardworldSearch(surface) {
  if (await hasPhone(surface)) await openBoardworldTab(surface, "search");
  else await clickBoardworldControl(surface.locator(".secondary[data-intent-open]"));
  await surface.locator("#intent-form").waitFor();
}
/** The appointment form opens from the calendar's own button. */
export async function openBoardworldPlanForm(surface) {
  if (!(await surface.locator("#appointment-form").count())) await surface.locator("[data-calendar-new]").first().click();
  await surface.locator("#appointment-form").waitFor();
}
/** Saving by hand: the button on wide screens, the first line of the menu on phones. */
export async function saveBoardworldNow(surface) {
  const button = surface.locator('.topbar [data-ui="save"]');
  if ((await button.count()) && (await button.isVisible())) return button.click();
  await surface.locator('[data-ui="menu"]').first().click();
  await surface.locator('dialog [data-ui="save"]').click();
  await surface.locator('dialog [data-ui="close"]').first().click();
}
/** Language: the selector on wide screens, the menu on phones; the start screen has its own. */
export async function selectBoardworldLanguage(surface, language) {
  const selector = surface.locator("[data-game-language]").first();
  if ((await selector.count()) && (await selector.isVisible())) await selector.selectOption(language);
  else {
    await surface.locator('[data-ui="menu"]').first().click();
    await surface.locator(`dialog [data-ui="language:${language}"]`).click();
  }
}

export async function openBoardworldTab(surface, id) {
  const control = await boardworldTabControl(surface, id);
  await control.click();
}

export async function boardworldDestinations(surface) {
  await waitForBoardworldNavigation(surface);
  const ids = locator => locator.evaluateAll(buttons => buttons.map(button => button.dataset.tab));
  if (await surface.locator(".game-tabs").count())
    return ids(surface.locator(".game-tabs [data-tab]"));
  assert.deepEqual(await ids(surface.locator(".primary-nav [data-tab]")), ["board", "dashboard", "work", "phone"], "four primary areas");
  const selected = await surface.locator(".game-shell.is-table").count() ? "board" : await surface.locator(".sheet-body").getAttribute("data-page");
  const language = ["tr", "en", "pl"].indexOf(await surface.locator("html").getAttribute("lang"));
  assert.ok(language >= 0, "supported interface language");
  const destinations = ["board"];
  for (const area of ["dashboard", "work"]) {
    await surface.locator(`.primary-nav [data-tab="${area}"]`).click();
    destinations.push(...await ids(surface.locator(".section-nav > [data-tab]")));
  }
  await surface.locator('.primary-nav [data-tab="phone"]').click();
  const apps = await ids(surface.locator(".phone-apps [data-tab]"));
  assert.deepEqual(apps, Object.keys(PHONE_APPS), "every app has its place on the phone");
  for (const app of apps)
    assert.equal((await surface.locator(`.phone-apps [data-tab="${app}"] > span`).innerText()).trim(), PHONE_APPS[app][language], `${app} names its actual destination`);
  destinations.push("phone", ...apps, "watch");
  await openBoardworldTab(surface, selected);
  assert.equal(new Set(destinations).size, destinations.length, "no page is listed twice");
  return destinations;
}
