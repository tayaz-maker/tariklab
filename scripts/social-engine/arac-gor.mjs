// Compare the same street views in two builds. Serve the local public/ as it is, then repeat after rebuilding.
// node scripts/social-engine/arac-gor.mjs /tmp/se-v1/before
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { join, resolve } from "node:path";
import { chromium } from "playwright";
import { serve } from "./serve.mjs";

const out = resolve(process.argv[2] ?? "/tmp/se-v1/after");
await mkdir(out, { recursive: true });
const server = await serve();
let browser;
try {
  // The world seed controls the street. Chromium's seed also fixes the quick-start character.
  browser = await chromium.launch({ headless: true, args: ["--mute-audio", "--js-flags=--random-seed=1832"] });
  for (const [area, spots] of [["daramcik", [23, 45, 54]], ["kadikoy", [53.5, 31.8, 77]]]) {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 632 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
    await ctx.addInitScript(() => {
      localStorage.setItem("tariklab.social-engine.sound", "off");
      localStorage.setItem("tariklab.social-engine.music", "off");
    });
    const page = await ctx.newPage(), errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.clock.install({ time: new Date("2017-04-18T06:59:00Z") });
    await page.clock.pauseAt(new Date("2017-04-18T07:00:00Z"));
    await page.goto(`http://127.0.0.1:${server.address().port}/games/social-engine/?qa=1&seed=1832`);
    await page.waitForFunction(() => window.__se);
    assert.equal(await page.evaluate(() => window.__se.sound().on), false);
    await page.locator("#new").dispatchEvent("click");
    await page.waitForFunction(() => !document.querySelector("#creator").hidden);
    await page.evaluate(() => {
      document.querySelector("#name").value = "Ekin";
      document.querySelector("#quick").click();
    });
    await page.waitForFunction(() => window.__se.world());
    await page.evaluate(async (area) => {
      const qa = window.__se, w = qa.world();
      w.player.opening.at = "";
      w.convo = null;
      if (area !== "daramcik") await qa.git(area);
      qa.speed(0.25);
    }, area);
    for (const [light, minute, kind, x] of [
      ["gunduz", 13 * 60 + 10, "araba", spots[0]],
      ["yagmur", 19 * 60 + 55, "motor", spots[1]],
      ["gece", 22 * 60 + 20, "araba", spots[2]],
    ]) {
      await page.evaluate(({ light, minute, kind, x }) => {
        const qa = window.__se, w = qa.world(), p = w.player;
        p.on = null;
        p.cars = [];
        qa.skipTo(minute);
        qa.rain(light === "yagmur");
        w.convo = w.fight = w.toast = p.career.at = null;
        Object.assign(p, { sleepUntil: 0, held: null, seat: null, hunger: 10, energy: 90, x, y: 11.95, on: 71 });
        p.licence.st = 3;
        p.done.drive = 1;
        p.phone.f.stopped = qa.minute();
        p.cars.push({ id: 71, k: kind, x, y: p.y, a: 0, v: 0, fuel: 0.79, cond: 94, col: light === "gece" ? 5 : 0, how: "own", tax: qa.minute() + 43200, mod: light === "gece" ? ["neon", "jant"] : [] });
      }, { light, minute, kind, x });
      // Let the driving camera and captions settle, then move under power. The clock stops between frames.
      for (let i = 0; i < 25; i++) await page.clock.fastForward(200);
      await page.keyboard.down("ArrowRight");
      for (let i = 0; i < 6; i++) await page.clock.fastForward(200);
      await page.keyboard.up("ArrowRight");
      const state = await page.evaluate((start) => {
        const qa = window.__se, w = qa.world(), p = w.player, car = p.cars.find((c) => c.id === p.on);
        return { area: w.place ?? "daramcik", minute: qa.minute(), rain: w.weather.kind === "rain", driving: car?.k, moving: car?.v > 0 && car.x > start, sound: qa.sound().on, errors: qa.errors() };
      }, x);
      assert.deepEqual(state, { area, minute: minute + 1, rain: light === "yagmur", driving: kind, moving: true, sound: false, errors: [] });
      assert.deepEqual(errors, []);
      assert.ok(await page.locator("#dash").isVisible());
      assert.ok(await page.locator("#panel").isHidden());
      const path = join(out, `${area}-${light}.png`);
      await page.screenshot({ path, animations: "disabled" });
      console.log(path);
    }
    await ctx.close();
  }
} finally {
  await browser?.close();
  server.close();
}
