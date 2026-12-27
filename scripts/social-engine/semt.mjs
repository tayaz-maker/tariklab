// Another quarter, looked at the way a player comes to it: by bus from Daramcık, at three hours of the day, on foot, on both maps and back again.
//   SE_SEMT=ornek:uskudar:tests/fixtures/ornek-semt.ts SE_OUT_DIR=/tmp/ornek node scripts/social-engine/build.mjs
//   SE_ROOT=/tmp/ornek node scripts/social-engine/semt.mjs [quarter=ornek] [out=/tmp/semt] [x,y x,y …: where to look]
// The pictures are for looking at; what is measured is that one gets there and back, that nothing is thrown, that nobody stands in a wall and that
// every counter and every page opens.
import assert from "node:assert/strict";
import { mkdirSync, readFileSync } from "node:fs";
import { SIZES, audit } from "./phone.mjs";
import { life } from "./road.mjs";

export async function semtChecks(browser, base, out, id = "ornek", look = [[12, 11], [48, 16], [59, 17], [79, 21], [30, 22]]) {
  const problems = [];
  let looked = 0;
  const ctx = await browser.newContext({ viewport: { width: 390, height: 632 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true }),
    { page, errs, se } = await life(ctx, base, true),
    shot = (name) => page.screenshot({ path: `${out}/semt-${id}-${name}.png` }),
    ride = async (to) => {
      await page.waitForSelector("#panel:not([hidden]) [data-svc]");
      // a gate with many places asks first where to, and on the next page how
      const nereye = page.locator(`[data-svc="go:kapi:${to}"]`);
      if (await nereye.count()) await nereye.tap();
      await page.locator(`[data-svc^="git:${to}:"]`).first().tap();
      await page.waitForFunction((q) => { const w = window.__se.world(); return (w.place ?? "daramcik") === q && !w.yolda && !w.player.held; }, to, { timeout: 60000 });
    };
  await se(() => window.__se.skipTo(9 * 60));
  // the stop for a quarter of this city, the coach for another one
  const other = process.env.SE_UZAK;
  await se((far) => { const w = window.__se.world(); Object.assign(w.player, far ? { x: 118.6, y: 12.5 } : { x: 42.5, y: 9.5 }, { money: 500, hunger: 10, energy: 95 }); w.weather = { kind: "clear", from: 0, to: 0 }; }, !!other);
  await page.waitForTimeout(400);
  await shot("durak");
  await page.keyboard.press("e");
  await page.waitForSelector("#panel:not([hidden])");
  await shot("sefer");
  await ride(id);
  await page.waitForTimeout(900);
  await shot("varis");
  // how many of them are about, at the best of the three hours
  let most = 0;
  for (const [name, tod] of [["sabah", 600], ["aksamustu", 1080], ["gece", 1290]]) {
    await se((t) => window.__se.skipTo(t), tod);
    most = Math.max(most, await se(() => window.__se.world().npcs.filter((n) => n.area && !n.hidden).length));
    for (const [k, [x, y]] of look.entries()) {
      await se(([a, b]) => { const p = window.__se.world().player; Object.assign(p, { x: a + 0.5, y: b + 0.5, hunger: 10, energy: 95, sleepUntil: 0, held: null, seat: null }); }, [x, y]);
      await page.waitForTimeout(500);
      await shot(`${name}-${k}`);
      looked++;
    }
  }
  assert.ok(most >= 8, `never more than ${most} people about`);
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.waitForTimeout(500);
  await shot("masaustu");
  await page.setViewportSize({ width: 390, height: 632 });
  await page.evaluate(() => window.__se.phone());
  await page.waitForSelector(".phone");
  await page.locator('.ph-apps [data-ph="app:harita"]').tap();
  await page.waitForTimeout(500);
  await shot("harita");
  for (const b of await se(audit)) problems.push(`the map: ${b}`);
  for (const [width, height] of SIZES) {
    await page.setViewportSize({ width, height });
    await page.waitForTimeout(80);
    for (const b of await se(audit)) problems.push(`the map at ${width}×${height}: ${b}`);
    looked++;
  }
  await page.setViewportSize({ width: 390, height: 632 });
  await page.keyboard.press("Escape");
  await page.keyboard.press("Escape");
  // a life put away here is taken up again here
  await page.reload();
  await page.waitForFunction(() => window.__se);
  const errors = errs.slice();
  await ctx.close();
  return { looked, problems, errors };
}

/** The places that are on the list, by their ids. */
export const listed = () => [...readFileSync(new URL("../../src/games/social-engine/world/areas/index.ts", import.meta.url), "utf8").matchAll(/^\s*\{ id: "([a-z]+)".*getir:/gm)].map((m) => m[1]);

/** Every other place that is listed, shortly: along both streets in the evening and at night, by thumb, with its map; nothing thrown, nothing that covers something else. */
export async function shortly(browser, base, out, ids) {
  const problems = [],
    errors = [];
  let looked = 0;
  for (const id of ids) {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 632 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true }),
      { page, errs, se } = await life(ctx, base, true);
    await se((q) => window.__se.git(q), id);
    for (const [tod, xs] of [[1080, [[12, 11], [60, 22], [108, 11]]], [1290, [[12, 22], [60, 11], [108, 22]]]]) {
      await se((t) => window.__se.skipTo(t), tod);
      for (const [x, y] of xs) {
        await se(([a, b]) => Object.assign(window.__se.world().player, { x: a + 0.5, y: b + 0.5, hunger: 10, energy: 95, sleepUntil: 0, held: null, seat: null }), [x, y]);
        await page.waitForTimeout(400);
        for (const b of await se(audit)) problems.push(`${id} (${x},${y}) at ${tod}: ${b}`);
        looked++;
      }
      await page.screenshot({ path: `${out}/semt-${id}-${tod}.png` });
    }
    await se(() => window.__se.open("map"));
    for (const [width, height] of [[320, 568], [844, 390], [390, 632]]) {
      await page.setViewportSize({ width, height });
      await page.waitForTimeout(120);
      for (const b of await se(audit)) problems.push(`the map of ${id} at ${width}×${height}: ${b}`);
      looked++;
    }
    assert.equal(await se(() => window.__se.world().place), id);
    errors.push(...errs.map((t) => `${id}: ${t}`));
    await ctx.close();
  }
  return { looked, problems, errors };
}

if (process.argv[1]?.endsWith("semt.mjs")) {
  const { chromium } = await import("playwright"),
    { serve } = await import("./serve.mjs"),
    [id = "ornek", out = "/tmp/semt", ...at] = process.argv.slice(2),
    server = await serve(),
    browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH });
  mkdirSync(out, { recursive: true });
  const said = await semtChecks(browser, `http://127.0.0.1:${server.address().port}/games/social-engine/index.html`, out, id, at.length ? at.map((q) => q.split(",").map(Number)) : undefined).catch((err) => ({ err }));
  await browser.close();
  server.close();
  console.log(said.err ?? JSON.stringify(said, null, 1));
  process.exit(said.err || said.problems.length || said.errors.length ? 1 : 0);
}
