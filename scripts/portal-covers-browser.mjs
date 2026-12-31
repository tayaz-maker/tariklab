// Run against the built site. In particular, tapping a link in WebKit need not focus it.
import assert from "node:assert/strict";
import { chromium, firefox, webkit } from "playwright";
import { checkedUrl } from "./browser-guard.mjs";

const origin = checkedUrl(process.argv[2]);
for (const engine of [chromium, webkit, firefox]) {
  const browser = await engine.launch({ headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 632 }, hasTouch: true, isMobile: engine !== firefox });
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.goto(origin);
    await page.waitForLoadState("networkidle");
    const covers = await page.evaluate(() => Array.from(document.querySelectorAll(".book-photo img"), (img) => img.currentSrc));
    assert.equal(covers.length, 2);
    const slug = "hanedanian";
    const link = page.locator('[data-slug="' + slug + '"] .book-link');
    await link.tap();
    await page.waitForSelector('[data-slug="' + slug + '"][data-open] img[srcset]');
    assert.equal(new URL(page.url()).pathname, "/");
    await link.tap();
    await page.waitForURL("**/oyna/" + slug);
    await page.frameLocator("iframe").locator("#welcome").waitFor();
    await page.goto(new URL("/credits.html", origin).href);
    for (const lang of ["tr", "en", "pl", "tr"]) {
      await page.locator('#dil [data-lang="' + lang + '"]').click();
      await page.waitForSelector('html[lang="' + lang + '"]');
      const images = page.locator("img.face");
      assert.equal(await images.count(), 13);
      for (const image of await images.all()) {
        await image.scrollIntoViewIfNeeded();
        await page.waitForFunction((el) => el.complete && el.naturalWidth === 480, await image.elementHandle());
      }
    }
    // a cover on this page opens its game, and that game then lies ready on the shelf
    await page.locator("a.face-link[href='/oyna/son-koy-manager']").tap();
    await page.waitForURL("**/oyna/son-koy-manager");
    await page.locator("iframe").waitFor();
    await page.goto(origin);
    await page.waitForSelector('[data-slug="son-kasaba"] .book-ribbon', { state: "attached" });
    assert.deepEqual(errors, []);
    console.log(engine.name(), "two covers, first tap selects, second enters, all catalogue images load in three languages");
  } finally {
    await browser.close();
  }
}
