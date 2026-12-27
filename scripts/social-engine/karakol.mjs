// Walk to the police station from the map or the impounded car's directions. A night in custody ends at this same door.
import assert from "node:assert/strict";
import { join } from "node:path";
import { semt } from "../../src/games/social-engine/world/areas/istanbul/kadikoy/kadikoy.ts";
import { SIZES, audit } from "./phone.mjs";
import { life } from "./road.mjs";

export async function karakolChecks(browser, base, out) {
  const problems = [], errors = [], door = semt.plan.services.find((s) => s.id === "karakol");
  assert.ok(door);
  let looked = 0;
  for (const touch of [true, false]) {
    const screen = touch ? "telefon" : "masaustu",
      viewport = touch ? { width: 390, height: 664 } : { width: 1280, height: 720 },
      ctx = await browser.newContext({ viewport, ...(touch ? { hasTouch: true, isMobile: true, deviceScaleFactor: 2 } : {}) });
    await ctx.clock.install();
    try {
      const { page, errs, hit, se } = await life(ctx, base, touch),
        picture = (name) => page.screenshot({ path: join(out, `karakol-${screen}-${name}.png`) }),
        atDesk = async () => {
          await page.waitForSelector('#panel [data-svc="teslim"]');
          assert.match(await page.textContent("#panel"), /Kadıköy Polis Merkezi/);
          assert.doesNotMatch(await page.textContent("#panel"), /Daramcık Polis Merkezi|Değirmenaltı/);
          assert.equal(await se(() => window.__se.target()?.id), "karakol");
        };
      await se(() => window.__se.git("kadikoy"));
      await se(() => {
        window.__sus();
        const s = window.__se, w = s.world(), p = w.player;
        w.convo = null;
        Object.assign(p, { x: 9.5, y: 12.5, seat: null, money: 2000 });
        p.cars.push({ id: 401, k: "araba", how: "own", x: 28.5, y: 10.5, a: 0, v: 0, col: 2, tax: 0, fuel: 1, cond: 90, towed: true });
        // Wanted enough to turn oneself in, below the threshold for a random arrest on the way.
        p.law.heat = 23;
        p.law.charges.push({ k: "darp", m: s.minute(), proof: 0.6 });
        s.open("map");
      });
      const map = '#panel [data-place$="-karakol"]';
      await page.waitForSelector(map);
      assert.equal(await page.textContent(map), door.label);
      if (touch) {
        await page.keyboard.press("Escape");
        await se(() => window.__se.phone("arac"));
        await hit(`#panel [data-ph="yol:${door.x}:${door.y}"]`);
      } else await hit(map);
      await atDesk();
      if (touch) {
        for (const [width, height] of SIZES) {
          await page.setViewportSize({ width, height });
          for (const issue of await se(audit)) problems.push(`karakol ${width}×${height}: ${issue}`);
          looked++;
        }
        await page.setViewportSize(viewport);
      } else {
        assert.ok(await se(() => document.documentElement.scrollWidth <= innerWidth && [...document.querySelectorAll("#panel .sheet")].every((q) => q.scrollWidth <= q.clientWidth + 1)));
        looked++;
      }
      await picture("masa");
      await hit('#panel [data-svc="cekilen"]');
      await page.waitForFunction(() => !window.__se.world().player.cars[0].towed);
      assert.match(await page.textContent("#panel"), /teslim edildi/);
      // Hold the page's clock for the photograph. The night itself is stepped by the game, including the minute of release.
      await page.clock.pauseAt(await se(() => Date.now() + 60000));
      await hit('#panel [data-svc="teslim"]');
      await page.clock.runFor(180);
      assert.deepEqual(await se(() => {
        const w = window.__se.world(), p = w.player;
        return [w.place, p.held, p.law.surrendered, p.law.heat, p.law.trial > p.sleepUntil];
      }), ["kadikoy", "nezaret", true, 0, true]);
      assert.ok(await page.locator("#sleep").isVisible());
      assert.match(await page.textContent("#sleep-label"), /Kadıköy Polis Merkezi · Nezaret/);
      await picture("nezaret");
      const location = await se(() => {
        const s = window.__se, w = s.world(), p = w.player, until = p.sleepUntil;
        s.skipTo((until - 1) % 1440);
        s.skipTo(until % 1440);
        return [w.place, p.held, p.x, p.y, s.free(p.x, p.y), p.done.freedAt === until];
      });
      assert.deepEqual(location, ["kadikoy", null, door.x, door.y, true, true]);
      await page.clock.resume();
      await page.waitForSelector("#sleep", { state: "hidden" });
      await page.waitForFunction(() => window.__se.target()?.id === "karakol");
      await picture("kapi");
      if (touch) await hit("#prompt");
      else await page.keyboard.press("KeyE");
      await atDesk();
      assert.ok(await page.locator('#panel [data-svc="teslim"]').isDisabled());
      errors.push(...errs, ...(await se(() => window.__se.errors())));
    } finally {
      await ctx.close();
    }
  }
  return { looked, problems, errors };
}
