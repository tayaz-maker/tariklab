// Use the real sign, ticket, seats and stop button in both directions. A missed ride is tested against the clock in vehicle-bus.test.ts.
import assert from "node:assert/strict";
import { join } from "node:path";
import { life } from "./road.mjs";

export async function aracChecks(browser, base, out) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 632 }, hasTouch: true, isMobile: true });
  try {
    await ctx.addInitScript(() => { localStorage.setItem("tariklab.social-engine.sound", "off"); });
    const { page, errs, se } = await life(ctx, base, true);
    const board = async (to, time, how) => {
      await se(([to, time]) => {
        const qa = window.__se;
        qa.skipTo(time);
        window.__sus();
        Object.assign(qa.world().player, to === "kadikoy" ? { x: 42.5, y: 9.5 } : { x: 25.5, y: 14.5 }, { money: 50, hunger: 10, energy: 95 });
      }, [to, time]);
      await page.waitForFunction(() => window.__se.target()?.id === "kapi");
      await page.keyboard.press("e");
      const nereye = page.locator(`[data-svc="go:kapi:${to}"]`); // a gate with many places asks first where to
      if (await nereye.count()) await nereye.tap();
      await page.locator(`[data-svc="git:${to}:${how}"]`).tap();
      await page.waitForSelector("#otobus");
    };
    const tap = async (key) => {
      const button = page.locator(`#otobus [data-yolcu="${key}"]`);
      await button.waitFor({ timeout: 20000 });
      assert.ok(await button.evaluate((el) => {
        const b = el.getBoundingClientRect();
        return b.left >= 0 && b.top >= 0 && b.right <= innerWidth && b.bottom <= innerHeight && el.contains(document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2));
      }), key);
      await button.tap();
    };
    const arrive = async (place) => {
      await page.waitForFunction((place) => {
        const w = window.__se.world();
        return (w.place ?? "daramcik") === place && !w.yolda && !w.player.held;
      }, place, { timeout: 30000 });
      await page.waitForSelector("#otobus", { state: "detached" });
    };
    await board("kadikoy", 750, "durak");
    await tap("bas");
    await tap("ayakta");
    await tap("otur");
    await tap("ver");
    await page.waitForFunction(() => window.__se.world().yolda?.bus.yer === "verdi");
    await page.screenshot({ path: join(out, "otobus.png") });
    await tap("in");
    await arrive("kadikoy");
    await page.setViewportSize({ width: 320, height: 568 });
    await board("daramcik", 1040, "durak");
    await tap("bas");
    assert.equal(await se(() => window.__se.world().yolda.bus.yer), "ayakta");
    assert.equal(await page.isVisible('[data-yolcu="otur"]'), false);
    await tap("in");
    await arrive("daramcik");
    await page.setViewportSize({ width: 632, height: 390 });
    await board("kadikoy", 1130, "dolmus");
    assert.ok(await se(() => window.__se.world().yolda.bus.dolmus.ilk < 8));
    await tap("uzat");
    await page.waitForFunction(() => document.querySelector("#otobus p")?.textContent.includes("yolcu") || document.querySelector("#otobus p")?.textContent.includes("aldı"));
    await page.screenshot({ path: join(out, "dolmus.png") });
    await tap("musait");
    await arrive("kadikoy");
    return { looked: 3, errors: errs };
  } finally {
    await ctx.close();
  }
}

// On a short landscape screen the departure toast used to cover the words beneath the fare.
export async function yaziChecks(browser, base) {
  const ctx = await browser.newContext({ viewport: { width: 632, height: 390 }, hasTouch: true, isMobile: true });
  try {
    await ctx.addInitScript(() => { localStorage.setItem("tariklab.social-engine.sound", "off"); });
    const { page, errs, se } = await life(ctx, base, true);
    await se(() => {
      window.__sus();
      Object.assign(window.__se.world().player, { x: 42.5, y: 9.5, money: 50 });
    });
    await page.keyboard.press("e");
    if (await page.locator('[data-svc="go:kapi:kadikoy"]').count()) await page.locator('[data-svc="go:kapi:kadikoy"]').tap();
    await page.locator('[data-svc="git:kadikoy:dolmus"]').tap();
    await page.waitForSelector("#otobus p");
    await page.waitForTimeout(240);
    assert.equal(await se(() => {
      const lines = document.querySelector("#otobus p").getBoundingClientRect();
      const box = document.querySelector("#toast").getBoundingClientRect();
      return box.width > 0 && box.height > 0 && box.left < lines.right && box.right > lines.left && box.top < lines.bottom && box.bottom > lines.top;
    }), false, "the departure toast covers the shared van dialogue");
    return { looked: 1, errors: errs };
  } finally {
    await ctx.close();
  }
}
