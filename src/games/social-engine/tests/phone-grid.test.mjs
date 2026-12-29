// Exercise the actual 22-app launcher with an appointment competing for space.
import test from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

test("each app and label stays clear of the navigation bar, even with an appointment", async (t) => {
  const script = fileURLToPath(new URL("../../../../scripts/social-engine/serve.mjs", import.meta.url));
  const server = spawn(process.execPath, [script], { env: { ...process.env, SE_PORT: "0" } });
  t.after(() => { server.kill(); });
  const [line] = await once(server.stdout, "data", { signal: AbortSignal.timeout(10000) });
  const base = new URL(line.toString().trim());
  assert.equal(base.hostname, "127.0.0.1");
  const browser = await chromium.launch({ args: ["--mute-audio"] });
  t.after(() => browser.close());
  const page = await browser.newPage({ hasTouch: true, isMobile: true, viewport: { width: 320, height: 568 } });
  await page.route("**/*", (route) => new URL(route.request().url()).origin === base.origin ? route.continue() : route.abort());
  await page.goto(new URL("index.html?qa=1&seed=3107", base).href);
  const clipped = [];
  await page.waitForSelector("#new:enabled");
  for (const [width, height] of [[568, 320], [320, 568]]) {
    await page.setViewportSize({ width, height });
    const offscreen = await page.locator("#menu button").evaluateAll((buttons) =>
      buttons.filter((b) => b.getBoundingClientRect().bottom > innerHeight).map((b) => b.id));
    if (offscreen.length) clipped.push([width, height, ...offscreen]);
  }
  await page.tap("#new");
  const fits = await page.locator("#quick").evaluate((btn) => {
    const r = btn.getBoundingClientRect();
    return document.elementFromPoint(r.x + r.width / 2, r.bottom - 4)?.closest("button") === btn;
  });
  if (!fits) clipped.push([320, 568, "quick"]);
  await page.tap("#quick");
  await page.waitForSelector("#hud");
  await page.evaluate(() => {
    const game = Reflect.get(window, "__se"), w = game.world();
    w.convo = null;
    w.player.opening.at = "";
    w.player.phone.meets.push({ who: "nuri", m: game.minute() + 120, place: "Karabatak Çay Ocağı", x: 11.5, y: 16.5, st: "soz" });
    game.phone("home");
  });
  await page.locator(".ph-note").waitFor();
  await page.evaluate(() => Promise.all(document.getAnimations().filter((a) => Number.isFinite(a.effect?.getComputedTiming().endTime)).map((a) => a.finished.catch(() => null))));
  for (const [width, height] of [[320, 568], [375, 553], [390, 632], [568, 320], [667, 375], [844, 390], [430, 932], [1280, 720]]) {
    await page.setViewportSize({ width, height });
    const icons = await page.locator(".ph-apps button").evaluateAll((buttons) => {
      const screen = document.querySelector(".ph-screen")?.getBoundingClientRect();
      if (!screen) throw new Error("No phone screen");
      return buttons.map((btn) => {
        const r = btn.getBoundingClientRect(), label = btn.querySelector("span")?.getBoundingClientRect();
        const hit = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)?.closest("button");
        return { id: btn.getAttribute("data-ph"), ok: r.width >= 44 && r.height >= 44 && hit === btn && label && label.bottom <= screen.bottom + 0.5 && label.left >= screen.left && label.right <= screen.right };
      });
    });
    assert.ok(icons.length >= 22);
    for (const app of icons) if (!app.ok) clipped.push([width, height, app.id]);
  }
  const disabled = await page.evaluate(() => {
    Reflect.get(window, "__se").open("zaman", "gec");
    return [...document.querySelectorAll(".gecir button:disabled")].map((button) => {
      const style = getComputedStyle(button);
      return [style.opacity, style.borderImageSource === style.getPropertyValue("--f-gold").trim()];
    });
  });
  assert.ok(disabled.length);
  for (const [opacity, gold] of disabled) {
    assert.equal(opacity, "1", "the explanation reads at full strength");
    assert.equal(gold, false, "an unavailable action has no gold frame");
  }
  assert.deepEqual(clipped, []);
});
