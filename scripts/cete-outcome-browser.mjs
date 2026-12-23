// Real decision actions in fresh contexts; no user saves or engine test hooks.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdir, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { chromium } from "playwright";
import { hydratePlayer, makeRivals, MARKET_START, SAVE_VERSION } from "../src/game/data.ts";
import { checkedUrl } from "./browser-guard.mjs";
import { waitForHttp } from "./ci-readiness.mjs";

const port = process.env.CETE_BUILD === "1" ? "8087" : "8086";
const base = checkedUrl(process.env.CETE_BASE || `http://127.0.0.1:${port}`);
const out = `${process.env.RUNNER_TEMP || "/workspace"}/screenshots/cete-outcome/${process.env.CETE_LABEL || "preview"}`;
await mkdir(out, { recursive: true });
const server = process.env.CETE_BASE ? null : process.env.CETE_BUILD === "1"
  ? spawn(process.execPath, ["scripts/ci-built-preview.mjs", port], { stdio: "inherit", detached: true })
  : spawn("npm", ["run", "dev", "--", "--host", "127.0.0.1", "--port", port], { stdio: "inherit", detached: true });
let browser;
const results = [];
const servedBundles = [];
const responseReads = [];
const readSave = (page) => page.evaluate(() => JSON.parse(localStorage.getItem("tariklab::cete:1")).state.player);
try {
  if (server) {
    await waitForHttp(base, { timeoutMs: 90000, stopped: () => server.exitCode !== null || server.signalCode !== null });
  }
  browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH || undefined, args: ["--no-sandbox"] });
  // Two pages side by side: most of the matrix is waiting for the receipt, and the workflow step has five minutes
  // for the source and the built site together. Every cell still makes every check.
  const cells = ["tr", "en", "pl"].flatMap((lang) => [1440, 390, 320].flatMap((width) => ["no-preference", "reduce"].map((reducedMotion) => ({ lang, width, reducedMotion }))));
  const cellCount = cells.length;
  let first = true;
  const matrix = async () => { for (let cell = cells.shift(); cell; cell = cells.shift()) {
    const { lang, width, reducedMotion } = cell;
    const tag = `${lang}-${width}-${reducedMotion}`;
    const context = await browser.newContext({ viewport: { width, height: width === 1440 ? 900 : 844 }, reducedMotion });
    const player = hydratePlayer({ name: "Outcome Test", neighborhood: "eyup", level: 20, energy: 150, cash: 10000, jobsDone: 0, contractId: "c101", contractGun: 1, tutorialStep: 4, streakDay: "2026-10-04" });
    const fixture = { state: { version: SAVE_VERSION, player, rivals: makeRivals(), logs: [], hiz: 1, market: MARKET_START, savedAt: Date.now() }, version: SAVE_VERSION };
    await context.addInitScript(({ fixture, lang }) => {
      // Canonical legacy save: tests old-save migration without adding fields.
      if (!sessionStorage.getItem("outcome-seeded")) {
        localStorage.setItem("cete-savaslari-save-v1", JSON.stringify(fixture));
        localStorage.setItem("cete-age-ok", "1");
        localStorage.setItem("tariklab.language", lang);
        sessionStorage.setItem("outcome-seeded", "1");
      }
      // The game's clock ticks every two seconds and has income and losses of its own. Keep the save written
      // just before the job and the one written by the job, so a tick can never stand between the two.
      window.__saves = { last: null, job: null };
      const write = Storage.prototype.setItem;
      Storage.prototype.setItem = function (key, value) {
        if (key === "tariklab::cete:1") {
          const now = JSON.parse(value).state.player, saves = window.__saves;
          if (saves.last && now.jobsDone === saves.last.jobsDone + 1) saves.job ??= { before: saves.last, after: now };
          saves.last = now;
        }
        return write.call(this, key, value);
      };
      let seed = 77;
      Math.random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296) * 0.1;
    }, { fixture, lang });
    const page = await context.newPage();
    const errors = [];
    if (first) page.on("response", (response) => {
      if (/\/assets\/game-shell-[^/]+\.js$/.test(response.url())) {
        responseReads.push(response.body().then((bytes) => servedBundles.push({ url: response.url(), sha256: createHash("sha256").update(bytes).digest("hex") })));
      }
    });
    first = false;
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
    await page.goto(`${base}/cete-savaslari?sekme=icraat`, { waitUntil: "networkidle" });
    const action = page.getByRole("button", { name: lang === "tr" ? "İcraata çık" : lang === "pl" ? "Podejmij zlecenie" : "Take job", exact: true }).first();
    await action.waitFor();
    assert.equal(await page.locator("[data-outcome-moment]").count(), 0, "load does not replay");
    await page.screenshot({ path: `${out}/${tag}-before.png` });
    const before = await readSave(page);
    await action.click();
    const moment = page.locator("[data-outcome-moment]");
    await moment.waitFor({ state: "visible" });
    const focusSteal = await page.evaluate(() => !!document.activeElement?.closest("[data-outcome-moment]"));
    assert.equal(focusSteal, false, "focus remains on decision");
    await moment.hover(); // Freeze auto-dismiss while inspecting the receipt.
    const job = await page.evaluate(() => window.__saves.job);
    assert.ok(job, "the job is written to the save");
    const { after } = job;
    assert.equal(job.before.jobsDone, before.jobsDone);
    assert.equal(after.jobsDone, before.jobsDone + 1);
    assert.equal(after.contractId, null);
    assert.equal((await readSave(page)).jobsDone, after.jobsDone, "the save keeps the job");
    const display = await moment.locator("dd").allTextContents();
    const signed = (n) => `${n > 0 ? "+" : ""}${new Intl.NumberFormat(lang, { maximumFractionDigits: 1 }).format(n)}`;
    assert.deepEqual(display, [`${signed(after.cash - job.before.cash)} ₺`, signed(after.itibar - job.before.itibar), signed(after.isi - job.before.isi)]);
    const geometry = await moment.evaluate((el) => {
      const r = el.getBoundingClientRect();
      return { left: r.left, right: r.right, top: r.top, bottom: r.bottom, scrollWidth: el.scrollWidth, clientWidth: el.clientWidth, docWidth: document.documentElement.scrollWidth, width: innerWidth, canvas: el.querySelectorAll("canvas, img, audio, video").length,
        animations: el.getAnimations({ subtree: true }).map((a) => a.effect.getComputedTiming().duration) };
    });
    assert.ok(geometry.left >= 0 && geometry.right <= width && geometry.top >= 0 && geometry.bottom <= 900);
    assert.ok(geometry.scrollWidth <= geometry.clientWidth && geometry.docWidth <= width, JSON.stringify(geometry));
    assert.equal(geometry.canvas, 0);
    assert.ok(await page.getByRole("status").filter({ hasText: lang === "tr" ? "KAYIT KAPANDI" : lang === "pl" ? "KONTRAKT ZAMKNIĘTY" : "RECORD CLOSED" }).count() > 0);
    if (reducedMotion === "reduce") assert.equal(geometry.animations.length, 0);
    await page.screenshot({ path: `${out}/${tag}-after.png` });
    const close = moment.getByRole("button", { name: lang === "tr" ? "Sonucu kapat" : lang === "pl" ? "Zamknij wynik" : "Close outcome" });
    await close.focus();
    await page.mouse.move(0, 0);
    await page.waitForTimeout(2400);
    assert.equal(await moment.count(), 1, "keyboard focus pauses dismissal");
    await close.press("Escape");
    assert.equal(await moment.count(), 0, "Escape closes");
    assert.equal(await action.evaluate((el) => el === document.activeElement), true, "focus returns to origin");
    // Same ordinary job after the contract is closed: no milestone or repeat.
    await action.click();
    assert.equal(await moment.count(), 0, "ordinary repetition suppressed");
    // Compare the same minute of the game: on a slow machine its clock can go on before the page is read, so
    // load again until it has not. The comparison itself stays exact.
    const minute = (p) => `${p.gun}:${p.saat}:${p.dakika}`;
    let saved, restored;
    for (let i = 0; i < 6; i++) {
      saved = await readSave(page);
      await page.reload({ waitUntil: "networkidle" });
      await action.waitFor();
      assert.equal(await moment.count(), 0, "reload does not replay");
      restored = await readSave(page);
      if (minute(restored) === minute(saved)) break;
    }
    assert.equal(minute(restored), minute(saved), "a reload is read within the same minute");
    assert.equal(restored.jobsDone, saved.jobsDone);
    assert.equal(restored.contractId, null);
    assert.equal(restored.cash, saved.cash);
    assert.ok(!Object.keys(restored).some((k) => /moment|outcome/i.test(k)), "no save additions");
    assert.deepEqual(errors, []);
    results.push({ tag, ok: true, deltas: display, geometry, saveReload: true, noReplay: true, focusRestored: true, errors });
    await context.close();
  } };
  await Promise.all([matrix(), matrix()]);
  assert.equal(results.length, cellCount, "every language, width and motion setting was checked");
  // Unfocused normal motion exits in 2.2s; reduced motion stays until closed.
  for (const mode of ["no-preference", "reduce", "screen-switch", "keyboard"]) {
    const reducedMotion = (mode === "screen-switch" || mode === "keyboard") ? "reduce" : mode;
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion });
    await context.addInitScript(() => { localStorage.setItem("cete-age-ok", "1"); localStorage.setItem("tariklab.language", "tr"); let seed = 77; Math.random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296) * 0.1; });
    const page = await context.newPage();
    await page.goto(`${base}/cete-savaslari`, { waitUntil: "networkidle" });
    await page.getByPlaceholder("Örn. Halil").fill("Süre Testi");
    await page.getByRole("button", { name: /Sokağa in/i }).click();
    const action = page.getByRole("button", { name: "İcraata çık", exact: true }).first();
    await page.getByText("Ana ekrana ekle", { exact: true }).waitFor({ timeout: 7000 });
    await action.click();
    const moment = page.locator("[data-outcome-moment]");
    await moment.waitFor();
    await page.mouse.move(0, 0);
    const started = Date.now();
    assert.equal(await moment.locator(".cete-moment-foot").evaluate((el) => {
      const r = el.getBoundingClientRect();
      return !!document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)?.closest("[data-outcome-moment]");
    }), true, "install hint cannot occlude the receipt");
    if (mode === "keyboard") {
      await page.keyboard.press("Escape");
      assert.equal(await moment.count(), 0, "Escape also works from the decision button");
      assert.equal(await action.evaluate((el) => el === document.activeElement), true);
    } else if (mode === "screen-switch") {
      await page.getByRole("button", { name: "Ben", exact: true }).click();
      // The destination is lazy loaded: Suspense may retain hidden old DOM
      // until its module resolves. Verify the completed transition, not the
      // synchronous node count in the click's first frame.
      await moment.waitFor({ state: "detached" });
      assert.equal(await moment.count(), 0, "switch disposes card");
      await page.getByRole("button", { name: "İcraat", exact: true }).click();
      await action.waitFor();
      assert.equal(await moment.count(), 0, "return does not replay");
    } else if (reducedMotion === "reduce") {
      await page.waitForTimeout(2600);
      assert.equal(await moment.count(), 1);
      await moment.getByRole("button", { name: "Sonucu kapat" }).click();
      assert.equal(await moment.count(), 0);
    } else {
      await moment.waitFor({ state: "detached", timeout: 3000 });
      assert.ok(Date.now() - started >= 1500 && Date.now() - started <= 2500, `duration ${Date.now() - started}`);
    }
    results.push({ tag: `duration-${mode}`, ok: true, elapsed: Date.now() - started });
    await context.close();
  }
  // A spent action may become disabled: closing must land on the game region,
  // never on body. Frozen time isolates this real low-energy decision.
  {
    const context = await browser.newContext({ viewport: { width: 320, height: 844 } });
    const fixture = { state: { version: SAVE_VERSION, player: hydratePlayer({ name: "Focus Test", neighborhood: "eyup", energy: 24, jobsDone: 1, contractId: "c101", contractGun: 1, tutorialStep: 4, streakDay: "2026-10-04" }), rivals: [], logs: [], hiz: 1, market: MARKET_START }, version: SAVE_VERSION };
    await context.addInitScript((fixture) => {
      localStorage.setItem("cete-age-ok", "1"); localStorage.setItem("tariklab.language", "tr");
      localStorage.setItem("cete-savaslari-save-v1", JSON.stringify(fixture));
      Math.random = () => 0.1;
    }, fixture);
    const page = await context.newPage();
    await page.clock.install({ time: new Date("2026-10-04T11:59:00Z") });
    await page.goto(`${base}/cete-savaslari`, { waitUntil: "networkidle" });
    await page.clock.pauseAt(new Date("2026-10-04T12:00:00Z"));
    const action = page.getByRole("button", { name: "İcraata çık", exact: true }).first();
    await action.click();
    const moment = page.locator("[data-outcome-moment]");
    await moment.waitFor();
    for (let i = 0; i < 8 && await action.isEnabled(); i++) await action.press("Enter");
    assert.equal(await action.isDisabled(), true);
    await moment.getByRole("button", { name: "Sonucu kapat" }).focus();
    await page.keyboard.press("Escape");
    assert.equal(await moment.count(), 0);
    assert.equal(await page.locator(".game-shell main").evaluate((el) => el === document.activeElement), true);
    results.push({ tag: "disabled-origin-focus", ok: true });
    await context.close();
  }
} catch (e) {
  results.push({ ok: false, error: String(e.stack || e) });
  throw e;
} finally {
  await Promise.all(responseReads);
  await writeFile(`${out}/results.json`, JSON.stringify({ base, results, servedBundles }, null, 2));
  await browser?.close();
  if (server?.pid) { try { process.kill(-server.pid, "SIGTERM"); } catch { /* already stopped */ } }
}
console.log(JSON.stringify({ base, scenarios: results.length, ok: results.every((r) => r.ok), out }));
