// e-Vatandaş on the telephone: with nothing in it, and with something wrong on every paper; every paper pressed.
import assert from "node:assert/strict";
import { SIZES, audit } from "./phone.mjs";
import { life } from "./road.mjs";

export async function vatandasChecks(browser, base, out) {
  const problems = [];
  let looked = 0;
  const ctx = await browser.newContext({ viewport: { width: 390, height: 632 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true }),
    { page, errs, se } = await life(ctx, base, true),
    look = async (label, picture) => {
      for (const [width, height] of [[390, 632], ...SIZES]) {
        await page.setViewportSize({ width, height });
        await page.waitForTimeout(60);
        const bad = await se(audit);
        looked++;
        for (const b of bad) problems.push(`${label} at ${width}×${height}: ${b}`);
        if ((width === 390 && height === 632) || width === 320 || (width > height && height < 400)) await page.screenshot({ path: `${out}/vatandas-${picture}-${width}x${height}.png` });
      }
      await page.setViewportSize({ width: 390, height: 632 });
    },
    open = async () => {
      await page.evaluate(() => { if (!document.querySelector(".phone")) window.__se.phone(); });
      await page.waitForSelector(".phone");
      if (!(await page.$('.ph-apps [data-ph="app:vatandas"]'))) await page.locator('.ph-nav [data-ph="app:home"]').tap();
      await page.locator('.ph-apps [data-ph="app:vatandas"]').tap();
      await page.waitForSelector(".vatandas");
    };
  await page.evaluate(() => { if (!document.querySelector(".phone")) window.__se.phone(); });
  await page.waitForSelector(".ph-apps");
  await look("the first page of the telephone", "ana");
  await open();
  assert.match(await page.textContent(".vatandas"), /Kuyruk yok, sıra no yok\. Kayıtların temiz\./);
  await look("a clean record", "temiz");
  await se(() => {
    const p = window.__se.world().player;
    p.bio.sex = "e";
    p.service.st = "kacak";
    p.fin.icra = { debt: 128450.5, since: 0, stage: 1 };
    p.law.sabika = 12;
    p.career.days = 7199;
    p.school.docs = ["lise", "teknik", "saglik", "ticaret", "usta", "kamu"];
    p.school.level = 3;
    p.money = p.fin.bank = 0;
    // a guest in another country, on the last days of the ninety
    const w = window.__se.world(), gun = Math.floor((w.tick / 20 + 300) / 1440);
    p.yol = { at: null, soz: null, pas: 5000 * 1440, vize: 4000 * 1440, bas: null, gitti: {}, posta: [], f: {} };
    p.ucus = { girdi: { ulke: "pl", g: gun - 87, kisa: true } };
  });
  await open();
  assert.match(await page.textContent(".vatandas"), /Bakman gereken 4 kayıt var\./);
  await look("something wrong everywhere", "dolu");
  for (const id of ["nufus", "calisma", "diploma", "adres", "pasaport", "kalis", "arac", "borc", "askerlik", "sicil"]) {
    await open();
    await page.locator(`[data-belge="${id}"]`).tap();
    await page.waitForFunction(() => !document.querySelector(".vatandas"), null, { timeout: 5000 });
  }
  // the Polish lessons: a page of their own from the telephone
  await se(() => { const p = window.__se.world().player; p.dil = { k: "3".repeat(70), g: -1 }; p.energy = 80; });
  await page.evaluate(() => { if (!document.querySelector(".phone")) window.__se.phone(); });
  await page.waitForSelector(".phone");
  if (!(await page.$('.ph-apps [data-ph="app:lehce"]'))) await page.locator('.ph-nav [data-ph="app:home"]').tap();
  await look("the telephone with one more on it", "lehce-ana");
  await page.locator('.ph-apps [data-ph="app:lehce"]').tap();
  await page.waitForSelector('#panel [data-svc="ders"]');
  await look("the lessons", "lehce");
  await page.locator('#panel [data-svc="ders"]').tap();
  for (let i = 0; i < 6; i++) {
    await page.waitForSelector('#panel [data-svc="cevap:0"]');
    if (!i) await look("a question", "lehce-soru");
    await page.locator('#panel [data-svc^="cevap:"]').last().tap();
    await page.waitForTimeout(80);
  }
  await page.waitForSelector('#panel [data-svc="ders"]');
  const errors = errs.slice();
  await ctx.close();
  return { looked, problems, errors };
}
