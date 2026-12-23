/** Drive the real navigation controls in current and frozen released clients. */
import assert from "node:assert/strict";

const areaFor = {
  dashboard: "dashboard", life: "dashboard", plan: "dashboard", work: "dashboard",
  study: "dashboard", projects: "dashboard", goals: "dashboard", daramcik: "dashboard",
  bag: "dashboard",
  board: "board", stories: "board", log: "board", "expansion-world": "board",
  people: "people", expansion: "people",
  wallet: "wallet", enterprise: "wallet", "expansion-finance": "wallet",
};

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
  assert.ok(areaFor[id], `known Boardworld destination: ${id}`);
  const primary = surface.locator(`.primary-nav [data-tab="${areaFor[id]}"]`);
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
/** Shows a district on the table or in the city guide; nothing is spent by looking. */
export async function chooseBoardworldDistrict(surface, id) {
  await clickBoardworldControl(surface.locator(`[data-world-district="${id}"], [data-district="${id}"]`));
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
  const primary = await ids(surface.locator(".primary-nav [data-tab]"));
  assert.deepEqual(primary, ["dashboard", "board", "people", "wallet"], "four primary areas");
  const current = surface.locator('.section-nav > [aria-current="page"]');
  const table = await surface.locator(".game-shell.is-table").count();
  const selected = await current.count() ? await current.getAttribute("data-tab") : table ? "board" : "bag";
  const language = await surface.locator("html").getAttribute("lang");
  const labels = {
    tr: ["Kurumlar & şehirler", "Mülk & servet"],
    en: ["Institutions & cities", "Property & wealth"],
    pl: ["Instytucje i miasta", "Nieruchomości i majątek"],
  }[language];
  assert.ok(labels, `supported interface language: ${language}`);
  const destinations = [];
  for (const area of primary) {
    await surface.locator(`.primary-nav [data-tab="${area}"]`).click();
    if (await surface.locator(".game-shell.is-table").count()) {
      destinations.push("board");
      await surface.locator(".city-menu > summary").click();
    }
    destinations.push(...await ids(surface.locator(".section-nav > [data-tab]")));
    if (area === "board" || area === "wallet") {
      const destination = area === "board" ? "expansion-world" : "expansion-finance";
      assert.equal(await surface.locator(`.section-nav > [data-tab="${destination}"]`).innerText(),
        labels[area === "board" ? 0 : 1], `${destination} names its actual destination`);
    }
  }
  // Released clients before the table kept the bag here; now it is a page of the first area.
  destinations.push(...await ids(surface.locator(".utility-nav [data-tab]")));
  await openBoardworldTab(surface, selected || "dashboard");
  return [...new Set(destinations)];
}
