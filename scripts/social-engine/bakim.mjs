// Inspect an old car from the phone, drive it and service all three parts on a single receipt.
import assert from "node:assert/strict";
import { join } from "node:path";
import { audit } from "./phone.mjs";
import { life } from "./road.mjs";

export async function bakimChecks(browser, base, out) {
  const problems = [], errors = [];
  let looked = 0;
  for (const touch of [true, false]) {
    const svc = touch ? "benzin" : "galeri",
      ctx = await browser.newContext(touch ? { viewport: { width: 375, height: 553 }, hasTouch: true, isMobile: true } : { viewport: { width: 1280, height: 720 } });
    await ctx.clock.install();
    try {
      const { page, se, hit, errs } = await life(ctx, base, touch);
      if (touch) await se(() => window.__se.git("kadikoy"));
      await se(() => {
        const s = window.__se, w = s.world(), p = w.player;
        window.__sus();
        w.convo = null;
        p.career.at = null;
        p.licence.st = 3;
        p.omur.f.kemer = 1;
        const c = { id: 901, k: "araba", x: 56, y: 11.9, v: 0, a: 0, cond: 90, fuel: 1, col: 2, how: "own", tax: 1e9 };
        p.cars = [c];
        Object.assign(p, { x: c.x, y: c.y, on: c.id, money: 400, seat: null });
        s.phone("arac");
      });
      await page.waitForSelector("#panel .phone");
      assert.match(await page.textContent("#panel"), /Lastik %100 · Fren %100 · Akü %100/);
      assert.ok(await se(() => !window.__se.world().player.cars[0].bakim));
      await page.clock.pauseAt(await se(() => Date.now() + 60000));
      await hit('#panel [data-ph="kapa"]');
      await page.keyboard.down("ArrowRight");
      await page.clock.runFor(700);
      await page.keyboard.up("ArrowRight");
      await page.clock.runFor(1000);
      assert.ok(await se(() => {
        const c = window.__se.world().player.cars[0];
        return c.x > 56 && Object.values(c.bakim).every((v) => v < 100 && v > 99);
      }));
      await se(() => {
        const s = window.__se, p = s.world().player, c = p.cars[0];
        Object.assign(c, { x: 117.5, y: s.world().place ? 20.5 : 9.6, cond: 98, bakim: { lastik: 64, fren: 33, aku: 50 } });
        Object.assign(p, { x: c.x, y: c.y, on: null });
        s.phone("arac");
      });
      await page.clock.runFor(240);
      const line = page.getByText("Lastik %64", { exact: false });
      await line.scrollIntoViewIfNeeded();
      assert.match(await line.textContent(), /Fren %33 · Akü %50.*Balatalar/);
      if (touch) for (const issue of await se(audit)) problems.push(`bakım · ${issue}`);
      else assert.ok(await se(() => document.documentElement.scrollWidth <= innerWidth));
      looked++;
      await page.screenshot({ path: join(out, `bakim-${svc}.png`) });
      await hit('#panel [data-ph="kapa"]');
      await se((id) => window.__se.open("svc:" + id), svc);
      await page.clock.runFor(240);
      const repair = '#panel [data-svc="tamir"]';
      assert.match(await page.textContent(repair), /₺20/);
      await hit(repair);
      assert.deepEqual(await se(() => {
        const p = window.__se.world().player;
        return [p.money, p.cars[0].bakim];
      }), [380, { lastik: 100, fren: 100, aku: 100 }]);
      errors.push(...errs, ...(await se(() => window.__se.errors())));
    } finally {
      await ctx.close();
    }
  }
  return { looked, problems, errors };
}
