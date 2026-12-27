import assert from "node:assert/strict";
import { join } from "node:path";
import { life } from "./road.mjs";

// The player hits a parked van. The actual steering tick, not a prefilled report, opens the scene.
export async function kazaChecks(browser, base, out) {
  const ctx = await browser.newContext({ viewport: { width: 320, height: 568 }, hasTouch: true, isMobile: true });
  try {
    await ctx.addInitScript(() => { localStorage.setItem("tariklab.social-engine.sound", "off"); });
    const { page, errs, se } = await life(ctx, base, true);
    await se(() => {
      window.__sus();
      const qa = window.__se, w = qa.world(), p = w.player;
      w.weather = { kind: "clear", from: 0, to: 1e9 };
      w.convo = w.toast = null;
      for (const n of w.npcs) n.hidden = "away";
      p.phone.f.stopped = qa.minute();
      p.licence.st = 3;
      p.done.drive = 1;
      Object.assign(p, { x: 52, y: 12.3, on: 71, money: 500 });
      const c = { id: 71, k: "araba", x: p.x, y: p.y, a: 0, v: 5.6, fuel: 1, cond: 96, col: 3, how: "own", tax: 1e12 };
      p.cars = [c];
      w.street = [{ ...c, id: 72, how: "other", k: "panelvan", x: 54.6, v: 0 }];
    });
    const report = page.locator('[data-svc="tutanak"]');
    await report.waitFor({ timeout: 10000 });
    assert.match(await page.textContent("#panel"), /Duran araca/);
    await page.keyboard.press("Escape");
    assert.ok(await report.isVisible());
    await page.screenshot({ path: join(out, "tutanak.png") });
    await report.tap();
    await page.waitForSelector('[data-page="svc:kaza"] .primary[data-a="close"]');
    assert.match(await page.textContent("#panel"), /Sigorta karşı tarafı ödedi/);
    assert.ok(await se(() => {
      const w = window.__se.world();
      return !w.kaza && w.player.cars[0].cond < 96 && w.street[0].cond < 96 && w.player.money === 500;
    }));
    await page.locator('#panel .primary[data-a="close"]').tap();
    await page.waitForSelector("#panel", { state: "hidden" });
    return { looked: 1, errors: errs };
  } finally {
    await ctx.close();
  }
}
