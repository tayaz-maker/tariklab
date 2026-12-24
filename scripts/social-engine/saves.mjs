// What becomes of a life when the browser will not cooperate: run by bot.mjs. The store is filled to the last byte, or
// closed altogether, or holds half a life; the page is put away without a word; a life leaves in a file and comes back in
// another browser; a life from version 10 goes on.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { audit } from "./phone.mjs";
import { life } from "./road.mjs";

const KEY = "tariklab.social-engine.";
const V10 = readFileSync(new URL("../../src/games/social-engine/tests/fixtures/life-v10.json", import.meta.url), "utf8").trim();
const phone = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, hasTouch: true, isMobile: true, acceptDownloads: true };

/** The title page of a browser whose store was arranged beforehand. */
async function title(browser, base, prepare, arg) {
  const ctx = await browser.newContext(phone),
    page = await ctx.newPage(),
    errs = [];
  page.on("pageerror", (e) => errs.push(String(e.message)));
  page.on("console", (m) => m.type() === "error" && !/favicon|404/.test(m.text()) && errs.push(m.text()));
  if (prepare) {
    await page.route("**/arrange", (r) => r.fulfill({ contentType: "text/html", body: "<title>.</title>" }));
    await page.goto(new URL("arrange", base).href);
    await page.evaluate(prepare, arg);
  }
  await page.goto(`${base}?qa=1`);
  await page.waitForFunction(() => window.__se);
  return { ctx, page, errs, se: (fn, a) => page.evaluate(fn, a) };
}
const half = (t) => t.slice(0, Math.floor(t.length / 2));
/** Let the street run into the next hour, where it is written down. */
const nextHour = (se) =>
  se(async () => {
    const w = window.__se.world(),
      from = Math.floor(window.__se.minute() / 60);
    window.__se.speed(16);
    for (let i = 0; Math.floor(window.__se.minute() / 60) < from + 2; i++) {
      if (i > 900) throw new Error(`the street stands still at ${window.__se.minute()}`);
      await new Promise((ok) => setTimeout(ok, 100));
    }
    window.__se.speed(1);
    return w.toast?.text ?? "";
  });

export async function saveChecks(browser, base, out) {
  const report = {};
  // ---- no room left ----
  {
    const ctx = await browser.newContext(phone),
      { page, errs, se, hit } = await life(ctx, base, true);
    const free = await se((KEY) => {
      for (const k of Object.keys(localStorage)) localStorage.removeItem(k);
      // another game's things, to the last byte
      for (let n = 1 << 20; n >= 1; n = Math.floor(n / 2)) for (let i = 0; i < 12; i++) {
        try {
          localStorage.setItem(`baska.${n}.${i}`, "x".repeat(n));
        } catch {
          break;
        }
      }
      return Object.keys(localStorage).filter((k) => k.startsWith(KEY)).length;
    }, KEY);
    assert.equal(free, 0);
    // the first hour that cannot be written down says so, once, and in words
    let said = "";
    for (let i = 0; i < 4 && !/dosyaya al/.test(said); i++) said = await nextHour(se);
    assert.match(said, /Tarayıcı kayıt tutamıyor/);
    await se(() => window.__se.open("saves"));
    assert.match(await page.textContent("#panel .warn"), /dosyaya al/);
    for (const [width, height] of [[320, 568], [390, 844], [844, 390]]) {
      await page.setViewportSize({ width, height });
      await page.waitForTimeout(250);
      assert.deepEqual(await se(audit), [], `the saves at ${width}×${height}`);
    }
    await page.setViewportSize({ width: 390, height: 844 });
    await page.waitForTimeout(250);
    await page.screenshot({ path: join(out, "saves-full.png") });
    assert.equal(await page.isDisabled('[data-load="auto"]'), false, "it can still be opened while the page is there");
    // into a file it goes
    const [got] = await Promise.all([page.waitForEvent("download"), hit('[data-a="tofile"]')]),
      path = join(out, "life.json");
    await got.saveAs(path);
    assert.match(got.suggestedFilename(), /^daramcik-yolcu-\d+-gun\.json$/);
    const was = await se(() => ({ m: window.__se.minute(), money: window.__se.world().player.money, x: window.__se.world().player.x }));
    assert.deepEqual(errs, []);
    await ctx.close();
    // …and out of it in another browser
    const { ctx: c2, page: p2, errs: e2, se: s2 } = await title(browser, base);
    const [ask] = await Promise.all([p2.waitForEvent("filechooser"), p2.tap("#open-file")]);
    await ask.setFiles(path);
    await p2.waitForFunction(() => window.__se.world());
    const is = await s2(() => ({ m: window.__se.minute(), money: window.__se.world().player.money, x: window.__se.world().player.x, name: window.__se.world().player.name }));
    assert.equal(is.name, "Yolcu");
    assert.ok(Math.abs(is.m - was.m) < 3 && is.money === was.money && Math.abs(is.x - was.x) < 0.2, JSON.stringify([was, is]));
    assert.ok(await s2((KEY) => !!localStorage.getItem(`${KEY}auto`), KEY), "and is written down there at once");
    // a file that is something else is turned away, and the life on the table goes on
    await s2(() => window.__se.open("saves"));
    const [again] = await Promise.all([p2.waitForEvent("filechooser"), p2.tap('[data-a="fromfile"]')]);
    await again.setFiles({ name: "siir.json", mimeType: "application/json", buffer: Buffer.from("bir şiir") });
    await p2.waitForSelector("#panel .said");
    assert.match(await p2.textContent("#panel .said"), /okunamadı/);
    assert.equal(await s2(() => window.__se.world().player.name), "Yolcu");
    assert.deepEqual(e2, []);
    await c2.close();
    report.full = true;
  }
  // ---- a store that is closed altogether ----
  {
    const ctx = await browser.newContext(phone);
    await ctx.addInitScript(() => Object.defineProperty(window, "localStorage", { get: () => { throw new DOMException("The operation is insecure.", "SecurityError"); } }));
    const { page, errs, se, hit } = await life(ctx, base, true);
    await nextHour(se);
    await se(() => window.__se.open("pause"));
    await hit('[data-a="quit"]');
    assert.equal(await page.isDisabled("#continue"), false, "the page itself still knows the life");
    await hit("#continue");
    await page.waitForFunction(() => window.__se.world());
    assert.equal(await se(() => window.__se.world().player.name), "Yolcu");
    assert.deepEqual(errs, []);
    await ctx.close();
    report.closed = true;
  }
  // ---- half a life in the newest slot, a whole one in an older, and nonsense in the list ----
  {
    const { ctx, page, errs, se } = await title(browser, base, ([KEY, v10, torn]) => {
      localStorage.setItem(`${KEY}auto`, torn);
      localStorage.setItem(`${KEY}auto.meta`, JSON.stringify({ slot: "auto", name: "Yarım", minute: 900000, savedAt: 9e12 }));
      localStorage.setItem(`${KEY}2`, v10);
      localStorage.setItem(`${KEY}2.meta`, "null");
      localStorage.setItem(`${KEY}3`, "{");
      localStorage.setItem(`${KEY}3.meta`, "42");
    }, [KEY, V10, half(V10)]);
    assert.match(await page.textContent("#boot"), /bozulmuş; Devam et, açılabilen en yeni/);
    await page.tap("#continue");
    await page.waitForFunction(() => window.__se.world());
    assert.equal(await se(() => window.__se.world().v), await se((t) => JSON.parse(t).v + 1, V10), "a life from version 10 was brought forward");
    await se(() => window.__se.open("saves"));
    const text = await page.textContent("#panel");
    assert.match(text, /Yarım.*bozulmuş, açılmaz/s);
    assert.match(text, /3\. kayıt.*okunamadı.*bozulmuş/s);
    assert.equal(await page.isDisabled('[data-load="3"]'), true);
    await page.screenshot({ path: join(out, "saves-torn.png") });
    await page.tap("#panel .x"); // the street stands still behind an open page
    // a life from before school and the army is asked one thing, once, and then goes on
    await page.waitForSelector('#panel [data-sex="e"]', { timeout: 15000 });
    await page.screenshot({ path: join(out, "saves-asked.png") });
    assert.deepEqual(await se(audit), []);
    await page.tap('#panel [data-sex="e"]');
    await page.waitForSelector("#panel", { state: "hidden" });
    assert.equal(await se(() => window.__se.world().player.bio.sex), "e");
    await nextHour(se);
    assert.deepEqual(errs, []);
    await ctx.close();
    report.torn = true;
  }
  // ---- nothing but half a life ----
  {
    const { ctx, page, errs } = await title(browser, base, ([KEY, torn]) => localStorage.setItem(`${KEY}auto`, torn), [KEY, half(V10)]);
    assert.match(await page.textContent("#boot"), /Kaydın bozulmuş, açılmıyor/);
    assert.equal(await page.isDisabled("#continue"), true);
    assert.deepEqual(await page.evaluate(audit), []);
    assert.deepEqual(errs, []);
    await ctx.close();
  }
  // ---- the telephone throws the page away without a word; then a new life is begun beside the old ----
  {
    const ctx = await browser.newContext(phone),
      { page, errs, se, hit } = await life(ctx, base, true);
    await se(() => (window.__se.world().player.money = 4321));
    const m = await se(() => window.__se.minute());
    await page.goto("about:blank");
    await page.goto(`${base}?qa=1`);
    await page.waitForFunction(() => window.__se);
    await hit("#continue");
    await page.waitForFunction(() => window.__se.world());
    const back = await se(() => ({ m: window.__se.minute(), money: window.__se.world().player.money }));
    assert.equal(back.money, 4321, "the last minute was not lost");
    assert.ok(back.m >= m && back.m < m + 30, `${back.m} after ${m}`);
    await se(() => window.__se.open("pause"));
    await hit('[data-a="quit"]');
    await hit("#new");
    assert.equal(await page.isVisible("#creator-risk"), false);
    await page.fill("#name", "Yeni");
    await hit("#quick");
    await page.waitForFunction(() => window.__se.world());
    assert.match(await se(() => window.__se.world().toast?.text ?? ""), /1\. kayda alındı/);
    // with every slot taken the next one is told what it would cost
    await se(() => window.__se.open("saves"));
    for (const s of ["2", "3"]) await hit(`[data-save="${s}"]`);
    await se(() => (window.__se.world().player.money += 1));
    await se(() => window.__se.open("pause"));
    await hit('[data-a="quit"]');
    await hit("#new");
    assert.match(await page.textContent("#creator-risk"), /Yeni .*üstüne yazılır/);
    await page.waitForTimeout(400);
    assert.deepEqual(await se(audit), []);
    await page.screenshot({ path: join(out, "saves-risk.png") });
    assert.deepEqual(errs, []);
    await ctx.close();
    report.away = true;
  }
  return report;
}
