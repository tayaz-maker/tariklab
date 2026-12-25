// A building, with a finger: run by bot.mjs and tour.mjs. Its page, alone and with somebody in the other room: the jar, the chart, a turn done by hand;
// coffee for whoever lives upstairs; everything that comes up between two floors and in one kitchen, on the smallest screens; and a drill on a Sunday that
// wakes whoever is asleep under it. What is said is read by tests/bina.test.ts.
import assert from "node:assert/strict";
import { join } from "node:path";
import { KAVANOZ, KOMSU } from "../../src/games/social-engine/world/bina.ts";
import { SIZES, audit } from "./phone.mjs";
import { life } from "./road.mjs";
import { misread } from "./worst.mjs";

const SMALL = [[320, 568], [667, 375]],
  DAY = 1440;

export async function binaChecks(browser, base, out) {
  const problems = [];
  let looked = 0,
    met = 0;
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true }),
    { page, errs, se } = await life(ctx, base, true),
    look = async (label, picture = "", sizes = SIZES) => {
      await page.waitForTimeout(sizes === SMALL ? 40 : 220);
      for (const [width, height] of sizes) {
        await page.setViewportSize({ width, height });
        await page.waitForTimeout(sizes === SMALL ? 30 : 70);
        looked++;
        for (const b of [...(await se(audit)), ...(await se(misread))]) problems.push(`${label} at ${width}×${height}: ${b}`);
      }
      await page.setViewportSize({ width: 390, height: 844 });
      if (picture) await page.screenshot({ path: join(out, `bina-${picture}.png`) });
    },
    shut = async () => {
      await se(() => {
        window.__se.world().player.career.at = null;
        if (document.querySelector("#panel .an") && !document.querySelector("#panel").hidden) window.__se.open("mesai");
      });
      for (let i = 0; i < 4 && (await page.locator("#panel").isVisible()); i++) {
        await page.keyboard.press("Escape");
        await page.waitForTimeout(80);
      }
    },
    /** At home, at some minute, with nothing else on. */
    home = async (m, more = {}) => {
      await shut();
      await se(([m, more]) => {
        const w = window.__se.world(),
          p = w.player;
        w.tick = (m - 300) * 20 - 4;
        w.toast = w.convo = w.fight = w.chase = w.over = null;
        w.weather = { kind: "clear", from: 0, to: 0 };
        Object.assign(p, { held: null, sleepUntil: 0, seat: null, on: null, hunger: 10, energy: 90, money: 400, x: 10.5, y: 5.5 });
        p.rent.due = p.phone.plan = p.career.next = 1e12;
        if (p.family) p.family.next = 1e12;
        if (p.nizam) p.nizam.adam.next = p.nizam.rica.next = 1e12;
        if (p.un) p.un.next = 1e12;
        p.service.st = "yapti";
        p.done.adim = 1;
        Object.assign(p, more);
      }, [m, more]);
      const had = await se(() => window.__se.minute());
      await page.waitForFunction((m) => window.__se.minute() > m, had, { timeout: 20000 });
    },
    press = async (svc) => {
      await page.locator(`#panel [data-svc="${svc}"]`).tap();
      await page.waitForTimeout(140);
    };

  // ---- the page, alone ----
  await home(60 * DAY + 18 * 60);
  await se(() => window.__se.open("svc:bina"));
  await page.waitForTimeout(150);
  await look("the building", "sayfa");
  await press("kahve");
  assert.ok(await se(() => window.__se.world().player.mah.ust.kahve > 0), "coffee for two floors");
  await shut();

  // ---- and with somebody ----
  await home(61 * DAY + 18 * 60, { ortak: { id: "irem", since: 0, mood: 60, owed: 0, next: 1e12, f: {} } });
  await se(() => window.__se.open("svc:bina"));
  await page.waitForTimeout(150);
  await press("pay:25");
  await press("cizelge:1");
  await press("is:0");
  assert.deepEqual(await se(() => [window.__se.world().player.ortak.f.pay, window.__se.world().player.ortak.f.cizelge, window.__se.world().player.ortak.f.is0]), [25, 1, 0]);
  await look("a jar and a chart", "ortak");
  await page.locator('#panel [data-svc^="yap:"]').first().tap();
  await page.waitForTimeout(140);
  assert.match(await page.textContent("#panel"), /✓/);
  await look("one of the four is done", "", SMALL);

  // ---- everything that is asked ----
  await se(() => {
    const w = window.__se.world();
    w.player.ortak.f.kav = 92;
    w.player.mah.f.aidat = 2;
  });
  for (const [k, l] of [["ust:", KOMSU], ["kavanoz:", KAVANOZ]]) for (const t of l) {
    const text = await se(([k, id]) => {
      window.__se.world().player.career.at = { k: "mah", id: k, m: window.__se.minute(), what: id, step: 0 };
      window.__se.open("mesai");
      return document.querySelector("#panel").textContent;
    }, [k, t.id]);
    assert.doesNotMatch(text, /[{}]|undefined|NaN/, `${t.id}: ${text.slice(0, 200)}`);
    assert.ok(text.length > 60, t.id);
    await look(`${k} ${t.id}`, t.id, SMALL);
    met++;
  }
  await shut();
  await se(() => window.__se.open("svc:bina"));
  await page.waitForTimeout(150);
  await look("two months on the list", "borc", SMALL);
  await press("ode");
  assert.equal(await se(() => window.__se.world().player.mah.f.aidat ?? 0), 0);

  // ---- a drill, at eight, on a Sunday ----
  let sun = 62;
  while ((sun + 1) % 7 !== 6) sun++;
  await home(sun * DAY + 8 * 60 + 6);
  await se((m) => {
    const w = window.__se.world(),
      p = w.player;
    p.sleepUntil = m + 200;
    p.mah.ust.bek = { id: "matkap", m };
  }, sun * DAY + 8 * 60 + 10);
  await page.waitForFunction(() => window.__se.world().player.career.at?.what === "matkap" && !document.querySelector("#panel").hidden, null, { timeout: 30000 });
  assert.equal(await se(() => window.__se.world().player.sleepUntil), 0, "nobody sleeps through that");
  await ctx.close();
  return { met, looked, problems, errors: errs };
}
