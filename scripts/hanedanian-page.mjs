// Steps shared by the browser checks of HANEDANIAN. They use what a player has:
// buttons, the map and the save menu. Nothing here reaches into the campaign.
import assert from "node:assert/strict";

export const GAME = "/games/hanedanian/";
export const SAVE_DB = "tariklab-hanedanian-2";
export const JOURNAL = "tariklab::hanedanian:emergency:v2";

export const ready = (page) => page.waitForFunction(() => document.documentElement.dataset.ready === "true");
export const drawn = (page) => page.waitForFunction(() => document.querySelector("#welcome").hidden && Number(document.querySelector("#world-map").dataset.drawnTiles) === 42);

/** Steps out of the introduction and answers whatever is waiting, first open choice first. */
export async function settle(page, limit = 40) {
  for (let i = 0; i < limit; i++) {
    // A window may wait for a scene to end (ui.hold in app.js); until then the page only looks settled.
    await page.waitForFunction(() => !document.body.classList.contains("turning"));
    const open = await page.evaluate(() => {
      const dialog = document.querySelector("#dialog");
      if (!dialog.open) return null;
      for (const name of ["intro-skip", "choose", "next", "peek"]) {
        const button = dialog.querySelector(`[data-action="${name}"]:not([disabled])`);
        if (button) return name;
      }
      return "other";
    });
    if (!open) return;
    if (open === "other") await page.locator("#dialog-close").click();
    else await page.locator(`#dialog [data-action="${open}"]:not([disabled])`).first().click();
    if (open === "peek") return;
  }
  assert.fail("windows keep opening");
}
export async function startHouse(page, { seed, founder, difficulty, name } = {}) {
  await page.locator('[data-action="new"]').first().click();
  await page.locator('#new-form input[name="seed"]').fill(seed);
  if (name) await page.locator('#new-form input[name="name"]').fill(name);
  for (const [field, value] of Object.entries({ founder, difficulty })) if (value) await page.locator(`#new-form label.radio:has(input[name="${field}"][value="${value}"])`).click();
  await page.locator('#new-form button[type="submit"]').click();
  await drawn(page);
  await settle(page);
}
export async function resume(page) {
  await ready(page);
  await page.locator('#welcome [data-load="auto"]').first().click();
  await drawn(page);
  await settle(page);
}
export async function exportState(page) {
  await settle(page);
  await page.locator("#menu-button").click();
  await page.locator('#dialog [data-action="export"]').click();
  const state = JSON.parse(await page.locator("#export-text").inputValue()).state;
  await page.locator("#dialog").press("Escape");
  await settle(page);
  return state;
}
export async function manualSave(page) {
  await settle(page);
  await page.locator("#menu-button").click();
  await page.locator('#dialog [data-action="manual-save"]').click();
  await page.locator("#dialog-notice.good").waitFor();
  await page.locator('#dialog [data-action="resume"]').click();
  await settle(page);
}
export async function importText(page, raw) {
  if (await page.locator("#welcome").isVisible()) await page.locator('#welcome [data-action="import"]').click();
  else {
    await settle(page);
    await page.locator("#menu-button").click();
    await page.locator('#dialog [data-action="import"]').click();
  }
  await page.locator("#import-text").fill(raw);
  await page.locator('#import-form button[type="submit"]').click();
}
/** Where a province stands on the screen, after bringing it into view. */
export async function placeOf(page, id) {
  await page.evaluate((il) => window.hanedanianMap.focus(il), id);
  await page.waitForTimeout(650);
  return page.evaluate((il) => {
    const map = window.hanedanianMap,
      spot = map.world.ils[il],
      p = map.toScreen(spot.x, spot.y),
      box = map.canvas.getBoundingClientRect();
    return { x: p.x + box.left, y: p.y + box.top };
  }, id);
}
export async function tapPlace(page, id, touch = false) {
  const { x, y } = await placeOf(page, id);
  if (touch) await page.touchscreen.tap(x, y);
  else await page.mouse.click(x, y);
}
/** Ends the year and answers what it brings. */
export async function endYear(page) {
  await settle(page);
  await page.locator("#end-year").click();
  await page.waitForFunction(() => !document.body.classList.contains("turning"));
  await settle(page);
}
export async function layout(page, label) {
  const m = await page.evaluate(() => {
    const ids = [...document.querySelectorAll("[id]")].map((n) => n.id);
    return { width: innerWidth, height: innerHeight, scroll: document.documentElement.scrollWidth, text: document.body.innerText.trim().length, repeated: ids.filter((id, i) => ids.indexOf(id) !== i) };
  });
  assert.ok(m.text > 50, `${label}: empty screen`);
  assert.ok(m.scroll <= m.width + 1, `${label}: wider than the window ${JSON.stringify(m)}`);
  assert.deepEqual(m.repeated, [], `${label}: repeated ids`);
  return { label, ...m };
}
/** Every button a finger may need is big enough and inside the window. */
export async function targets(page, label) {
  const bad = await page.evaluate(() => {
    const root = document.querySelector("#dialog[open]") || document.body;
    const roomy = (node) => {
      const outer = node.parentElement?.closest("[data-action]")?.getBoundingClientRect();
      return outer && outer.height >= 34 && outer.width >= 44;
    };
    const scrolls = (node) => {
      for (let p = node.parentElement; p; p = p.parentElement) {
        const c = getComputedStyle(p);
        if (/auto|scroll/.test(c.overflowX + c.overflowY)) return true;
      }
      return false;
    };
    return [...root.querySelectorAll("button")]
      .filter((n) => n.checkVisibility({ visibilityProperty: true, opacityProperty: true }))
      .map((n) => ({ name: (n.textContent || n.getAttribute("aria-label") || "").trim().slice(0, 40), r: n.getBoundingClientRect(), roomy: roomy(n), scrolls: scrolls(n) }))
      .filter(({ r, roomy: ok, scrolls: s }) => (!ok && (r.height < 40 || r.width < 40)) || (!s && (r.left < -1 || r.right > innerWidth + 1 || r.top < -1 || r.bottom > innerHeight + 1)))
      .map(({ name, r }) => `${name} ${Math.round(r.width)}x${Math.round(r.height)} at ${Math.round(r.left)},${Math.round(r.top)}`);
  });
  assert.deepEqual(bad, [], `${label}: buttons too small or out of reach`);
}
