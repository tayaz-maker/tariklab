import { verifyScopedEngineLoads } from "./scoped-engine-browser.mjs";
// Wave 1 save repairs: real Chromium controls, storage faults, and reloads.
import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { chromium } from "playwright";
import { createStaticGameServer } from "./static-game-server.mjs";
import { checkedOutputPath } from "./browser-guard.mjs";

const args = process.argv.slice(2);
const arg = (name, fallback) => args.includes(name) ? args[args.indexOf(name) + 1] : fallback;
const root = resolve(arg("--serve", "public"));
const label = arg("--label", "source");
const proofRoot = resolve(process.env.RUNNER_TEMP || "/workspace", "screenshots");
const out = checkedOutputPath(resolve(proofRoot, "wave1-save", label), [proofRoot]);
await mkdir(out, { recursive: true });
const moduleAt = (file) => import(pathToFileURL(resolve(root, "games", file)).href);
const [Town, TownData] = await Promise.all([moduleAt("son-kasaba/sim.js"), moduleAt("son-kasaba/data.js")]);
const copy = (state) => JSON.parse(JSON.stringify(state));
const keys = { town: "tariklab.nextwave.son-kasaba.slot1" };
const townSave = Town.createTown({ context: "balanced" });
while (!townSave.ended && townSave.events.length <= 45) {
  const action = townSave.events.filter((event) => event.status === "open")
    .flatMap((event) => TownData.EVENTS.find((definition) => definition.id === event.id).choices
      .map((choice) => {
        const command = `event:${event.id}:${choice.id}`;
        return { command, ...Town.actionInfo(townSave, command) };
      }))
    .filter((candidate) => !candidate.reason).sort((a, b) => a.cost - b.cost)[0];
  assert.equal(action ? Town.applyTownAction(townSave, action.command) : Town.advanceTown(townSave), true);
}
assert.ok(townSave.events.length > 45);

const server = createStaticGameServer(root);
await new Promise((done) => server.listen(0, "127.0.0.1", done));
const base = `http://127.0.0.1:${server.address().port}`;
const results = [];
let browser;

async function stored(page, key) {
  return page.evaluate((name) => localStorage.getItem(name), key);
}
async function parsed(page, key) {
  return JSON.parse(await stored(page, key));
}
async function screenshot(page, name) {
  await page.screenshot({ path: `${out}/${name}.png`, fullPage: true, scale: "css" });
}
async function layout(page, tag) {
  const measured = await page.evaluate(() => ({
    viewport: innerWidth, content: document.documentElement.scrollWidth,
    language: window.tlabI18n?.getLang?.(),
  }));
  assert.ok(measured.content <= measured.viewport + 1, `${tag}: horizontal overflow ${JSON.stringify(measured)}`);
  return measured;
}

async function townCase(page, tag) {
  await page.locator("#menu-continue").click();
  await page.locator("#town-advance").waitFor();
  assert.deepEqual(await parsed(page, keys.town), townSave, "loading does not reset the 46-event save");
  await page.locator("#town-advance").click();
  const after = await parsed(page, keys.town);
  const expected = copy(townSave);
  Town.advanceTown(expected);
  assert.deepEqual(after, expected, "real month control applies the expected consequences once");
  await page.reload({ waitUntil: "networkidle" });
  await page.locator("#menu-continue").click();
  await page.locator("#town-advance").waitFor();
  assert.deepEqual(await parsed(page, keys.town), after);
  await screenshot(page, tag);
  return { month: after.month, retainedEvents: after.events.length, saveReload: true };
}

try {
  browser = await chromium.launch({ headless: true,
    executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH || undefined,
    args: ["--no-sandbox", "--disable-dev-shm-usage"],
  });
  await verifyScopedEngineLoads(browser, base);
  for (const language of ["tr", "en", "pl"]) for (const width of [390, 1280]) {
    for (const [game, fixture, check] of [["son-kasaba", { [keys.town]: JSON.stringify(townSave) }, townCase]]) {
      const tag = `${game}-${language}-${width}`;
      const context = await browser.newContext({ viewport: { width, height: 900 },
        isMobile: width === 390, hasTouch: width === 390, reducedMotion: "reduce" });
      await context.addInitScript(({ language, fixture }) => {
        localStorage.setItem("tariklab.language", language);
        if (!sessionStorage.getItem("wave1-save-seeded")) {
          for (const [key, value] of Object.entries(fixture)) localStorage.setItem(key, value);
          sessionStorage.setItem("wave1-save-seeded", "yes");
        }
      }, { language, fixture });
      const page = await context.newPage();
      page.setDefaultTimeout(10000);
      const errors = [];
      page.on("pageerror", (error) => errors.push(String(error)));
      page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
      try {
        await page.goto(`${base}/games/${game}/index.html`, { waitUntil: "networkidle" });
        const details = await check(page, tag, language);
        const measured = await layout(page, tag);
        assert.equal(measured.language, language);
        assert.deepEqual(errors, [], `${tag}: no runtime/console errors`);
        results.push({ tag, ok: true, ...details, layout: measured, errors });
        console.log(`PASS ${tag}`);
      } catch (error) {
        await screenshot(page, `${tag}-failure`).catch(() => {});
        results.push({ tag, ok: false, error: error.stack, errors });
        console.error(`FAIL ${tag}: ${error.message}`);
      } finally {
        await context.close();
      }
    }
  }
} finally {
  await writeFile(`${out}/results.json`, JSON.stringify({ label, root, results }, null, 2));
  await browser?.close();
  await new Promise((done) => server.close(done));
}
assert.equal(results.length, 6, "every language and viewport cell must run");
assert.equal(results.filter((result) => !result.ok).length, 0, "see results.json for failed browser cells");
console.log(JSON.stringify({ label, cells: results.length, passed: results.filter((result) => result.ok).length, out }));
