// The passenger is someone who lives on the current map. Start at the same kerb,
// invite them through the phone and let the driver's directions take the car to the stop.
import assert from "node:assert/strict";
import { join } from "node:path";
import { audit } from "./phone.mjs";
import { life } from "./road.mjs";

export async function yolcuChecks(browser, base, out) {
  const problems = [], errors = [];
  let looked = 0;
  for (const touch of [true, false]) {
    const place = touch ? "kadikoy" : "daramcik",
      ctx = await browser.newContext(touch ? { viewport: { width: 375, height: 553 }, hasTouch: true, isMobile: true } : { viewport: { width: 1280, height: 720 } });
    await ctx.clock.install();
    try {
      const { page, se, hit, errs } = await life(ctx, base, touch);
      if (touch) await se(() => window.__se.git("kadikoy"));
      const [who, name] = await se(() => {
        const s = window.__se, w = s.world(), p = w.player;
        window.__sus();
        w.convo = null;
        p.career.at = null;
        p.licence.st = 3;
        p.omur.f.kemer = 1;
        p.phone.f.stopped = s.minute();
        const c = { id: 901, k: w.place ? "panelvan" : "araba", x: w.place ? 68.5 : 60.5, y: 12.1, v: 0, a: 0, cond: 90, fuel: 1, col: 2, how: "own", tax: 1e9, mua: 1e9 };
        p.cars = [c];
        Object.assign(p, { x: c.x, y: c.y, on: c.id, seat: null });
        const n = w.npcs.find((q) => q.area === w.place && q.age >= 18 && !q.rides && !q.tram && !q.job?.route);
        n.rel.player = 35;
        Object.assign(n, { x: c.x, y: c.y + 0.8, hidden: null, act: { type: "idle", until: 1e9 }, hunger: 5, goal: null, pi: 0, path: [] });
        p.phone.who = [n.id];
        s.rain(false);
        s.phone("arac");
        return [n.id, n.title];
      });
      const invite = `#panel [data-ph="yolcu:davet:${who}"]`;
      await page.waitForSelector(invite);
      await page.clock.pauseAt(await se(() => Date.now() + 60000));
      assert.equal(await page.textContent(invite), name);
      await hit(invite);
      await page.clock.runFor(240);
      const trip = await se(() => window.__se.world().yolcu);
      assert.ok(trip.bindi && trip.kim === who && trip.semt === place);
      assert.ok((await page.textContent("#panel")).includes(trip.ad));
      assert.equal(await se((id) => window.__se.world().npcs.find((n) => n.id === id).hidden, who), "away");
      if (touch) for (const issue of await se(audit)) problems.push(`yolcu · ${issue}`);
      else assert.ok(await se(() => document.documentElement.scrollWidth <= innerWidth));
      looked++;
      await page.screenshot({ path: join(out, `yolcu-${place}-koltuk.png`) });
      await hit('#panel [data-ph="yolcu:git"]');
      let heard = false;
      for (let i = 0; i < 100 && await se(() => !!window.__se.world().yolcu); i++) {
        await page.clock.runFor(200);
        if (!heard && await se(() => !!window.__se.world().yolcu?.laf)) {
          assert.ok((await page.textContent("#toast")).includes(name));
          heard = true;
          await page.screenshot({ path: join(out, `yolcu-${place}-sohbet.png`) });
        }
      }
      assert.ok(heard);
      assert.deepEqual(await se(([who, x, y]) => {
        const s = window.__se, w = s.world(), n = w.npcs.find((q) => q.id === who);
        return [!!w.yolcu, w.player.done.yolcu, n.hidden, s.free(n.x, n.y), Math.hypot(n.x - x, n.y - y) < 5, n.rel.player > 35];
      }, [who, ...trip.hedef]), [false, 1, null, true, true, true]);
      errors.push(...errs, ...(await se(() => window.__se.errors())));
    } finally {
      await ctx.close();
    }
  }
  return { looked, problems, errors };
}
