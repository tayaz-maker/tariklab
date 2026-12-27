// Watch actual frames on the two main streets. A second read in one frame must not move a car.
import assert from "node:assert/strict";
import { join } from "node:path";
import { life } from "./road.mjs";

export async function akisChecks(browser, base, out) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 632 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
  try {
    const { page, errs, se } = await life(ctx, base, true);
    const looked = [];
    for (const district of ["daramcik", "kadikoy"]) {
      if (district === "kadikoy") {
        await page.setViewportSize({ width: 844, height: 390 });
        await se(() => window.__se.git("kadikoy"));
      }
      const before = await se(() => {
        window.__sus();
        const qa = window.__se, w = qa.world(), p = w.player;
        w.convo = w.toast = w.olay = p.career.at = null;
        for (const n of w.npcs) n.hidden = "away";
        const first = qa.akis();
        if (!first.length) throw new Error("Empty street");
        Object.assign(p, { x: first[0].x, y: 10.95 });
        qa.speed(3);
        return first;
      });
      assert.ok(before.length <= 4);
      await page.waitForFunction((before) => {
        const qa = window.__se;
        return qa.akis().some((car) => {
          const [x, y] = qa.toScreen(car.x, car.y), old = before.find((v) => v.id === car.id);
          return old && Math.hypot(car.x - old.x, car.y - old.y) > 0.7 && x > 30 && y > 50 && x < innerWidth - 30 && y < innerHeight - 35;
        });
      }, before, { timeout: 15000 });
      const count = await se(() => {
        const qa = window.__se, w = qa.world();
        qa.speed(1);
        const read = () => JSON.stringify([qa.akis(), w.rng, w.rng2, w.tick]);
        if (read() !== read()) throw new Error("Traffic advanced without a tick");
        return qa.akis().length;
      });
      assert.ok(count > 0 && count <= 4);
      await page.screenshot({ path: join(out, `akis-${district}.png`) });
      looked.push({ district, count });
    }
    assert.deepEqual([...errs, ...(await se(() => window.__se.errors()))], []);
    return { looked };
  } finally {
    await ctx.close();
  }
}
