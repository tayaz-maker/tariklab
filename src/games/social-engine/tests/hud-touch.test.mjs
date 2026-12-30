// Standalone Chromium regression. Exercise the real controls, styles and hit testing without a timed story.
import test from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { fileURLToPath } from "node:url";
import { readFile } from "node:fs/promises";
import { chromium } from "playwright";

test("the joystick never intercepts the schedule or the home button on a short phone", async (t) => {
  const html = await readFile(new URL("../ui/index.html", import.meta.url), "utf8");
  const css = await readFile(new URL("../ui/styles.css", import.meta.url), "utf8");
  const browser = await chromium.launch({ args: ["--mute-audio"] });
  t.after(() => browser.close());
  const page = await browser.newPage({ hasTouch: true, isMobile: true });
  const hud = html.match(/<section id="hud"[\s\S]*?<\/section>/);
  assert.ok(hud);
  await page.setContent(`<meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}</style><body data-touch><main id="game">${hud[0]}</main>`);
  const intercepted = [];
  /** @type {[number, number, string][]} */
  const layouts = [[667, 375, "self"], [568, 320, "arrange"], [320, 568, "self"], [390, 632, "arrange"]];
  for (const [width, height, id] of layouts) {
    await page.setViewportSize({ width, height });
    await page.evaluate((id) => {
      /** @param {string} k */
      const el = (k) => {
        const node = document.getElementById(k);
        if (!node) throw new Error(k);
        return node;
      };
      el("hud").hidden = false;
      el("weather").hidden = el("ferry").hidden = true;
      el("goal").innerHTML = "<span><small>Mahalleli</small>Tramvaya bin, mahallenin öbür ucunu gör</span><em>5 m</em>";
      el("need").innerText = "Karnın acıktı";
      el("self").innerHTML = "<span><small>Yeni</small>Günlerini kur, zamanı geçir</span>";
      el("self").hidden = el("need").hidden = id !== "self";
      el("arrange").hidden = id !== "arrange";
      document.body.onclick = (e) => { if (e.target instanceof Element) document.body.dataset.last = e.target.closest("button")?.id || e.target.id; };
      document.body.dataset.last = "";
      el(id).scrollIntoView({ block: "nearest" });
    }, id);
    for (const selector of ["#" + id, "#stick .ring"]) {
      const bounds = await page.locator(selector).boundingBox();
      assert.ok(bounds, selector);
      const { x, y, width: w, height: h } = bounds;
      if (selector.startsWith("#stick")) {
        assert.ok(await page.evaluate(([x, y]) => document.elementFromPoint(x, y)?.closest("#stick") != null, [x + w / 2, y + h / 2]));
      } else {
        await page.touchscreen.tap(x + w / 2, y + h / 2);
        const actual = await page.getAttribute("body", "data-last");
        if (actual !== id) intercepted.push({ width, id, actual });
      }
    }
  }
  assert.deepEqual(intercepted, []);
});

test("decision costs and the ending balance are readable as soon as Continue can be tapped", async (t) => {
  const browser = await chromium.launch({ args: ["--mute-audio"] });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 320, height: 568 } });
  const css = await readFile(new URL("../ui/styles.css", import.meta.url), "utf8");
  await page.setContent(`<style>${css}</style><div class="gecis bitti"><p>Net azalış ₺32,75.</p><p style="--i:5">Kira borcun ₺1.100.</p><button>Devam</button></div>`);
  assert.deepEqual(await page.locator("p").evaluateAll((rows) => rows.map((row) => getComputedStyle(row).opacity)), ["1", "1"]);
});

test("rotation discards the previous frame's stop labels before the next layout", async (t) => {
  // Use the preview server's own entry point and ephemeral port. Only its loopback origin is allowed.
  const script = fileURLToPath(new URL("../../../../scripts/social-engine/serve.mjs", import.meta.url));
  const server = spawn(process.execPath, [script], { env: { ...process.env, SE_PORT: "0" } });
  t.after(() => { server.kill(); });
  const [line] = await once(server.stdout, "data", { signal: AbortSignal.timeout(10000) });
  const base = new URL(line.toString().trim());
  assert.equal(base.hostname, "127.0.0.1");
  const browser = await chromium.launch({ args: ["--mute-audio"] });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 667, height: 375 }, hasTouch: true, isMobile: true });
  await page.route("**/*", (route) => new URL(route.request().url()).origin === base.origin ? route.continue() : route.abort());
  await page.goto(new URL("index.html?qa=1&seed=42", base).href);
  await page.tap("#new");
  await page.tap("#quick");
  await page.waitForSelector("#hud");
  const state = await page.evaluate(() => {
    const stops = document.getElementById("stops"), way = document.getElementById("way");
    if (!stops || !way) throw new Error("Missing direction layer");
    // Inspect the gap between the resize event and the next animation frame.
    stops.hidden = way.hidden = false;
    window.dispatchEvent(new Event("resize"));
    return [way.hidden, stops.hidden];
  });
  assert.deepEqual(state, [true, true]);
});

test("a new life and another country's money are no gain; a wage still is", async (t) => {
  const script = fileURLToPath(new URL("../../../../scripts/social-engine/serve.mjs", import.meta.url));
  const server = spawn(process.execPath, [script], { env: { ...process.env, SE_PORT: "0" } });
  t.after(() => { server.kill(); });
  const [line] = await once(server.stdout, "data", { signal: AbortSignal.timeout(10000) });
  const base = new URL(line.toString().trim());
  assert.equal(base.hostname, "127.0.0.1");
  const browser = await chromium.launch({ args: ["--mute-audio"] });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 390, height: 632 }, hasTouch: true, isMobile: true });
  await page.route("**/*", (route) => new URL(route.request().url()).origin === base.origin ? route.continue() : route.abort());
  await page.addInitScript(() => {
    const seen = Object.assign(window, { chips: 0 });
    new MutationObserver((list) => {
      for (const q of list) for (const n of q.addedNodes) if (n instanceof Element && n.classList.contains("cl-chip")) seen.chips++;
    }).observe(document, { childList: true, subtree: true });
  });
  /** How many times the purse has flashed a change, once the page has had time to read it. */
  const chips = async () => { await page.waitForTimeout(1500); return page.evaluate(() => Reflect.get(window, "chips")); };
  /** @param {string} code */
  const qa = (code) => page.evaluate(code);
  await page.goto(new URL("index.html?qa=1&seed=42", base).href);
  await page.waitForTimeout(1200);
  await page.tap("#new");
  await page.tap("#quick");
  assert.equal(await chips(), 0, "the first sum of a life");
  assert.match(await page.locator("#money").innerText(), /₺/);
  await qa("window.__se.world().player.money += 25");
  assert.equal(await chips(), 1, "money that came in");
  await qa("window.__se.git('srodmiescie')");
  assert.equal(await chips(), 1, "lira that became złoty");
  assert.match(await page.locator("#money").innerText(), /zł/);
});
