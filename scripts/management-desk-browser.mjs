import {chooseTcLanguage, openTcFolds, revealTcNavigation} from './tc-sim-browser-navigation.mjs';
import assert from "node:assert/strict";

export async function deskLanguageSwitch(page, surface, lang, setup = false) {
  const snapshot = () => page.evaluate(() => JSON.stringify(Object.fromEntries(
    Object.entries(localStorage).filter(([key]) => key !== "tariklab.language" && key !== "tariklab.tc-sim.ui.v2"))));
  const before = await snapshot();
  const fields = () => surface.locator("#new-game-form [name]").evaluateAll(nodes => nodes.map(node => [node.name, node.value]));
  const draft = setup ? await fields() : null;
  for (const next of [lang === "tr" ? "en" : "tr", lang]) {
    const languageSurface = await surface.locator("#tc-sim-language").count() ? surface : page;
    const lifeShell = !setup && await surface.locator(".life-navigation").count() > 0;
    if (lifeShell) await chooseTcLanguage(surface, next);
    else await languageSurface.getByRole("button", { name: next.toUpperCase(), exact: true }).click();
    if (setup) {
      await surface.locator('#new-game-form button[type="submit"]').filter({ hasText: next === "en" ? "Start the new life" : "Yeni hayatı başlat" }).waitFor();
      assert.deepEqual(await fields(), draft, "Language switch erased setup draft");
    } else {
      if (await surface.locator(".desk-search-label").count())
        await surface.locator(".desk-search-label").filter({ hasText: next === "en" ? "Search this section" : "Bu bölümde ara" }).waitFor();
      else
        await surface.locator("#advance-week").filter({ hasText: next === "en" ? "End the week" : "Haftayı bitir" }).waitFor();
    }
    assert.equal(await snapshot(), before, "Language switch mutated game storage");
  }
}

// TC SIM keeps every job, school and person as one row that opens in place. The same
// promises are checked here: nothing missing, search, the person's sheet, every width,
// and a save that looking around never changes.
async function lifeDeskFlows(page, surface, lang, out) {
  const stored = () => page.evaluate(() => JSON.stringify(Object.fromEntries(Object.entries(localStorage).filter(([key]) => key !== "tariklab.tc-sim.ui.v2"))));
  const before = await stored();
  for (const screen of ["career", "education", "market", "finance", "people", "body", "dashboard"]) {
    await page.setViewportSize({ width: 1440, height: 900 });
    await (await revealTcNavigation(surface, screen)).click();
    const people = screen === "people", rows = surface.locator(people ? ".person-select" : ".satirlar > li"), count = await rows.count();
    // 58 jobs: the one held now stands above the list, the other 57 are rows.
    if (screen === "career") { assert.equal(count, 57); assert.equal(await surface.locator(".kunye h2").count(), 1); }
    if (screen === "education") assert.equal(count, 18);
    if (screen === "market") assert.equal(await surface.locator('[data-wealth-action="spend"]').count(), 13);
    if (screen === "career" || screen === "people") await openTcFolds(surface);
    if (screen === "career") {
      const columns = await surface.locator(".detail-summary").first().evaluate(node => getComputedStyle(node).gridTemplateColumns.split(" ").length);
      assert.ok(columns >= 3, `Desktop summary must stay compact rather than becoming a tall card stack: ${columns}`);
    }
    if (count) {
      if (!people) {
        const last = rows.last().locator("details");
        await last.locator("summary").click();
        assert.equal(await last.evaluate(node => node.open), true);
        assert.ok((await last.locator(":scope > div").innerText()).trim().length > 5);
      }
      const search = surface.locator(".desk-search");
      await search.fill("unmatched-qa-zzzz");
      assert.equal(await rows.filter({ visible: true }).count(), 0);
      assert.equal(await surface.locator(".desk-empty").isVisible(), true);
      if (screen === "career" && lang === "tr") {
        await search.fill("sofor");
        assert.ok(await rows.filter({ visible: true }).count() >= 1, "letters without their marks find the word too");
      }
      await search.fill("");
      assert.equal(await rows.filter({ visible: true }).count(), count);
      assert.equal(await surface.locator(".desk-empty").isVisible(), false);
    }
    await surface.evaluate(() => { document.scrollingElement.scrollTop = 0; });
    await page.screenshot({ path: `${out}/desk-tc-sim-${screen}-${lang}.png`, fullPage: false });
    for (const [width, height] of [[320,568],[360,800],[390,844],[430,932],[740,390],[768,1024],[820,1180],[1024,768],[1280,800],[1920,1080]]) {
      await page.setViewportSize({ width, height });
      if (people) await rows.nth(1).click();
      else if (count) await rows.first().locator("summary").click();
      assert.ok(await surface.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1), `tc-sim/${screen}/${width}: overflow`);
      // Contacts live in the telephone, so the sheet of a person opens inside the device on wide screens as well.
      if (people) {
        const sheet = surface.locator('.person-detail[role="dialog"]'), name = (await rows.nth(1).locator("strong").textContent()).trim();
        assert.equal(await sheet.isVisible(), true, "A person tap must open their sheet immediately");
        assert.equal(await sheet.getAttribute("aria-modal"), "true");
        assert.ok((await sheet.innerText()).includes(name));
        assert.ok(await sheet.evaluate(node => node.scrollHeight >= node.clientHeight && node.getBoundingClientRect().height <= innerHeight + 1));
        assert.equal(await sheet.evaluate(node => node.contains(document.activeElement)), true, "the open sheet holds the focus");
        if (width === 390) await page.screenshot({ path: `${out}/desk-tc-sim-people-${lang}-sheet.png`, fullPage: false });
        await page.keyboard.press("Escape");
        assert.equal(await sheet.count(), 0);
        assert.equal(await surface.locator(".person-select.is-current").evaluate(node => node === document.activeElement), true);
        assert.equal(await surface.locator("[inert]").count(), 0);
      }
    }
  }
  assert.equal(await stored(), before, "tc-sim: selecting/filtering/navigating/resizing changed save data");
  await deskLanguageSwitch(page, surface, lang);
}

export async function deskFlows(page, surface, id, lang, out) {
  if (!["tc-sim", "tc-sim-devlet"].includes(id)) return;
  if (id === "tc-sim") return lifeDeskFlows(page, surface, lang, out);
  const attr = "data-screen";
  const targets = ["policy", "institutions", "foreign", "regions", "society", "economy", "home"];
  const before = await page.evaluate(() => JSON.stringify(Object.fromEntries(Object.entries(localStorage).filter(([key]) => key !== "tariklab.tc-sim.ui.v2"))));
  for (const screen of targets) {
    await page.setViewportSize({ width: 1440, height: 900 });
    await surface.locator(`.compact-nav [${attr}="${screen}"]`).click();
    const rows = surface.locator(".desk-row");
    const count = await rows.count();
    if (screen === "policy") assert.equal(count, 48);
    if (!count) continue;
    assert.equal(await surface.locator(".desk-record").count(), count);
    await rows.last().click();
    assert.equal(await rows.last().getAttribute("aria-expanded"), "true");
    const detail = surface.locator(".desk-record:not([hidden])");
    assert.ok((await detail.innerText()).trim().length > 5);
    const search = surface.locator(".desk-search");
    const searchable = ".desk-row";
    const searchableCount = await surface.locator(searchable).count();
    await search.fill("unmatched-qa-zzzz");
    assert.equal(await surface.locator(`${searchable}:not([hidden])`).count(), 0);
    assert.equal(await surface.locator(".desk-empty").isVisible(), true);
    await search.fill("");
    assert.equal(await surface.locator(`${searchable}:not([hidden])`).count(), searchableCount);
    await rows.first().click();
    await surface.evaluate(() => { document.scrollingElement.scrollTop = 0; });
    await page.screenshot({ path: `${out}/desk-${id}-${screen}-${lang}.png`, fullPage: false });
    for (const [width, height] of [[320,568],[360,800],[390,844],[430,932],[740,390],[768,1024],[820,1180],[1024,768],[1280,800],[1920,1080]]) {
      await page.setViewportSize({ width, height });
      await rows.first().click();
      assert.ok(await surface.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1), `${id}/${screen}/${width}: overflow`);
      if (width <= 900) {
        const sheet = surface.locator('.management-inspector[role="dialog"]');
        assert.equal(await sheet.isVisible(), true);
        assert.equal(await sheet.getAttribute("aria-modal"), "true");
        assert.ok(await sheet.evaluate(node => node.scrollHeight >= node.clientHeight && node.getBoundingClientRect().height <= innerHeight + 1));
        if (width === 390) await page.screenshot({ path: `${out}/desk-${id}-${screen}-${lang}-sheet.png`, fullPage: false });
        await surface.locator(".inspector-close").press("Escape");
        assert.equal(await sheet.count(), 0);
        assert.equal(await rows.first().evaluate(node => node === document.activeElement), true);
        assert.equal(await surface.locator("[inert]").count(), 0);
      }
    }
  }
  const after = await page.evaluate(() => JSON.stringify(Object.fromEntries(Object.entries(localStorage).filter(([key]) => key !== "tariklab.tc-sim.ui.v2"))));
  assert.equal(after, before, `${id}: selecting/filtering/navigating/resizing changed save data`);
  await deskLanguageSwitch(page, surface, lang);
}
