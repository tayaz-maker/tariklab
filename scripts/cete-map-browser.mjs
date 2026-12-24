/**
 * Çete Savaşları — the atlas in a real browser.
 *
 * Names never cover each other, a sign, a mark or the clock; a district pressed on the map opens its card from
 * any tab; the buttons bring the map closer and back; the map stands still when nothing happens; the way of a
 * job is driven, or skipped for whoever asked for less motion.
 *
 * Reads the map through the handle that exists in development only, so run it against the dev server:
 *   npm run dev &  CETE_BASE=http://127.0.0.1:8080 node scripts/cete-map-browser.mjs [chromium|firefox|webkit]
 */
import assert from "node:assert/strict";
import * as playwright from "playwright-core";

const base = process.env.CETE_BASE || "http://127.0.0.1:8080";
const engine = process.argv[2] || "chromium";
const browser = await playwright[engine].launch(
  engine === "chromium" ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH || undefined, args: ["--no-sandbox"] } : {},
);
const TABS = 7;

async function open({ w, h, lang, less }) {
  const phone = w < 768 || h < 500;
  const context = await browser.newContext({
    viewport: { width: w, height: h },
    hasTouch: phone,
    ...(engine === "firefox" ? {} : { isMobile: phone }),
    reducedMotion: less ? "reduce" : "no-preference",
  });
  await context.addInitScript((lang) => {
    localStorage.setItem("tariklab.language", lang);
    localStorage.setItem("cete-install-dismissed", "1");
    localStorage.setItem("cete-age-ok", "1");
  }, lang);
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(`${base}/cete-savaslari`, { waitUntil: "load" });
  await page.waitForSelector('.cete-sehir[data-gorundu="true"]', { timeout: 60000 });
  await page.waitForTimeout(600);
  return { context, page, errors };
}
const start = async (page) => {
  await page.locator(".cete-form input").first().fill("Atlas");
  await page.locator(".cete-form .son button").click();
  await page.waitForSelector(".cete-serit .cete-kart");
  await page.waitForTimeout(700);
};
const settle = (page) => page.waitForFunction(() => !document.querySelector(".cete-igneler[data-ucus]") && !window.__ceteSahne.motor.ucuyor).then(() => page.waitForTimeout(700));

/** Everything written on the map now, and whatever it touches. */
const clashes = (page) =>
  page.evaluate(() => {
    const box = (e) => {
      const r = e.getBoundingClientRect();
      return { x0: r.left, x1: r.right, y0: r.top, y1: r.bottom };
    };
    const over = (a, b) => Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0) > 0.5 && Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0) > 0.5;
    const stage = box(document.querySelector(".cete-alan"));
    const names = window.__ceteSahne.adlar.gorunen().map((n) => [n.ad, [...n.govde, ...(n.pul ? [n.pul] : [])]]);
    const things = [...document.querySelectorAll(".cete-hud-dizi > *, .cete-uyari, .cete-defter-dugme, .cete-osm, .cete-yaklas, .cete-orta-dugme, .cete-baslik > *, .cete-igne[data-yerinde] > *")]
      .map((e) => [String(e.className), box(e)])
      .filter(([, b]) => b.x1 > b.x0);
    const bad = [];
    names.forEach(([name, parts], i) => {
      if (parts.some((p) => p.x0 < stage.x0 - 0.5 || p.x1 > stage.x1 + 0.5 || p.y0 < stage.y0 - 0.5 || p.y1 > stage.y1 + 0.5)) bad.push(`${name} leaves the stage`);
      for (const [what, b] of things) if (parts.some((p) => over(p, b))) bad.push(`${name} under ${what}`);
      for (const [other, q] of names.slice(i + 1)) if (parts.some((p) => q.some((s) => over(p, s)))) bad.push(`${name} over ${other}`);
    });
    return { count: names.length, bad };
  });
const press = async (page, district) => {
  const [x, y] = await page.evaluate((id) => {
    const s = window.__ceteSahne;
    return s.motor.yansit(...s.adres.yerXZ(id));
  }, district);
  await page.mouse.click(x, y);
};

let names = 0;
for (const [w, h, lang] of [[390, 844, "tr"], [320, 640, "pl"], [844, 390, "en"], [768, 1024, "tr"], [1440, 900, "pl"], [1920, 1080, "en"]]) {
  const { context, page, errors } = await open({ w, h, lang });
  const tag = `${engine} ${w}x${h} ${lang}`;
  // a district pressed on the map is chosen
  await press(page, "tarlabasi");
  await page.waitForTimeout(300);
  assert.equal(await page.evaluate(() => window.__ceteSahne.d.secili), 2, `${tag}: pressing the map chooses the district`);
  await settle(page);
  assert.deepEqual((await clashes(page)).bad, [], `${tag}: creation`);
  await start(page);
  for (let i = 0; i < TABS; i++) {
    await page.locator(".cete-sekme:visible").nth(i).click();
    await settle(page);
    // marks may settle a moment after the names were set; the names follow within half a second
    let seen = await clashes(page);
    if (seen.bad.length) {
      await page.waitForTimeout(1200);
      seen = await clashes(page);
    }
    names += seen.count;
    assert.deepEqual(seen.bad, [], `${tag}: tab ${i}`);
  }
  // pressed on another tab the map opens the street with the card of that district
  await page.locator(".cete-sekme:visible").nth(0).click();
  await page.evaluate(() => window.__ceteSahne.bak("sehir", 0));
  await settle(page);
  if (h > 400) {
    await press(page, "kadikoy");
    await page.waitForTimeout(1200);
    const now = await page.evaluate(() => ({ tab: document.querySelector("[data-sekme]")?.dataset.sekme, card: document.querySelector(".cete-serit [data-odak]")?.dataset.kart, lit: window.__ceteSahne.d.secili }));
    assert.deepEqual(now, { tab: "sokak", card: "kadikoy", lit: 3 }, `${tag}: a pressed district opens its card`);
    await settle(page);
  }
  if (w >= 768 && h > 500) {
    const s = () => page.evaluate(() => window.__ceteSahne.motor.birim);
    await page.evaluate(() => window.__ceteSahne.bak("sehir", 0));
    await settle(page);
    const before = await s();
    const [plus, minus] = [page.locator(".cete-yaklas button").nth(0), page.locator(".cete-yaklas button").nth(1)];
    await plus.focus();
    await page.keyboard.press("Enter");
    await settle(page);
    assert.ok((await s()) > before * 1.2, `${tag}: closer`);
    await minus.click();
    await settle(page);
    assert.ok(Math.abs((await s()) / before - 1) < 0.05, `${tag}: and back`);
    await page.locator(".cete-orta-dugme").click();
  }
  // nothing happens: nothing is drawn, but for a look at the marks now and then
  await settle(page);
  await page.waitForTimeout(800);
  const frames = await page.evaluate(async () => {
    const m = window.__ceteSahne.motor;
    const real = m.kare;
    let n = 0;
    m.kare = (t) => {
      n++;
      real(t);
    };
    await new Promise((f) => setTimeout(f, 2000));
    m.kare = real;
    return n;
  });
  assert.ok(frames <= 20, `${tag}: ${frames} frames in two quiet seconds`);
  assert.deepEqual(errors, [], tag);
  await context.close();
}

for (const less of [false, true]) {
  const { context, page, errors } = await open({ w: 390, h: 844, lang: "tr", less });
  await start(page);
  await page.locator(".cete-sekme:visible").nth(1).click();
  await settle(page);
  await page.locator('.cete-serit [data-odak] button:has-text("İcraata çık")').click();
  const driving = await page.evaluate(() => !!window.__ceteSahne.motor.yol && !window.__ceteSahne.motor.yol.bekler);
  assert.equal(driving, !less, less ? "no drive for whoever asked for less motion" : "the job is driven on the map");
  await page.waitForTimeout(1600);
  assert.equal(await page.evaluate(() => JSON.parse(Object.entries(localStorage).find(([k, v]) => /cete/.test(k) && /"jobsDone"/.test(v))[1]).state.player.jobsDone >= 0), true);
  assert.deepEqual(errors, []);
  await context.close();
}
await browser.close();
console.log(`CETE_MAP_PASS ${engine}: ${names} names in 42 views, none covered`);
