// The first screen on a slow line, run by bot.mjs and tour.mjs. Everything the build sends later (build.mjs: LATE) is held back for a while:
// the title has to stand, the street behind it has to go on, a finger that is quicker than the line is told to wait, and the page it asked
// for opens by itself when the rest has come. And once more with a parcel that never comes: it is said, and nothing breaks.
import assert from "node:assert/strict";
import { join } from "node:path";

export async function slowChecks(browser, base, out) {
  const report = {};
  /** A title page whose later parcels wait for `go`; `lose` is how many of them are dropped on the way. */
  const title = async (lose) => {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true }),
      page = await ctx.newPage(),
      errs = [];
    let go,
      held = 0;
    const gate = new Promise((ok) => (go = ok)),
      html = await (await fetch(base)).text(),
      first = new Set([...html.matchAll(/(?:href|src)="\.\/([\w-]+\.js)"/g)].map((m) => m[1]));
    assert.ok(first.size >= 4, "the page names what comes with the first screen");
    page.on("pageerror", (e) => errs.push(e.message));
    await page.route("**/games/social-engine/*.js", async (r) => {
      const name = new URL(r.request().url()).pathname.split("/").at(-1);
      if (first.has(name)) return r.continue();
      const k = held++;
      await gate;
      return (k < lose ? r.abort() : r.continue()).catch(() => undefined);
    });
    // WebKit and Firefox call a page loaded only when what it asked for later has come as well; a hand does not wait for that
    await page.goto(base, { waitUntil: "domcontentloaded" });
    await page.waitForFunction(() => !document.querySelector("#new").disabled, null, { timeout: 30000 });
    return { ctx, page, errs, go, held: () => held };
  };

  // ---- a slow line ----
  {
    const { ctx, page, errs, go, held } = await title(0),
      light = () => page.evaluate(() => {
        const c = document.querySelector("canvas"),
          d = document.createElement("canvas");
        d.width = d.height = 24;
        const g = d.getContext("2d");
        g.drawImage(c, 0, 0, 24, 24);
        return [...g.getImageData(0, 0, 24, 24).data].join();
      });
    await page.waitForTimeout(700);
    assert.ok(held() >= 5, `${held()} parcels are still on their way`);
    const one = await light();
    await page.waitForTimeout(1500);
    assert.ok(new Set(one.split(",")).size > 12, "the street behind the title is drawn");
    assert.notEqual(await light(), one, "and goes on");
    await page.locator("#new").tap();
    await page.waitForTimeout(150);
    assert.equal(await page.locator("#boot").textContent(), "Mahalle toparlanıyor…");
    assert.ok(await page.locator("#creator").isHidden());
    // only a picture to look at: WebKit has its letters ready when the page is loaded, and this one is not yet
    await page.screenshot({ path: join(out, "slow-waiting.png"), timeout: 4000 }).catch(() => undefined);
    go();
    await page.locator("#creator").waitFor({ state: "visible", timeout: 20000 });
    assert.equal(await page.locator("#boot").textContent(), "");
    assert.deepEqual(errs, []);
    report.later = held();
    await ctx.close();
  }
  // ---- a line that breaks ----
  {
    const { ctx, page, errs, go } = await title(1);
    await page.locator("#new").tap();
    go();
    await page.waitForFunction(() => /Bağlantı koptu/.test(document.querySelector("#boot").textContent), null, { timeout: 20000 });
    assert.ok(await page.locator("#creator").isHidden());
    assert.deepEqual(errs.filter((e) => !/import|module|fetch|load/i.test(e)), []);
    report.lost = true;
    await ctx.close();
  }
  return report;
}
