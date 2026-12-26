// Property away from Daramcık on the real page: the agent's table, the page of another place, a deed, the telephone's page about it, the three who would
// see to it, one of them hired, and his books.
import assert from "node:assert/strict";
import { SIZES, audit } from "./phone.mjs";
import { life } from "./road.mjs";

export async function uzakChecks(browser, base, out) {
  const problems = [];
  let looked = 0;
  const ctx = await browser.newContext({ viewport: { width: 390, height: 632 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true }),
    { page, errs, se } = await life(ctx, base, true),
    look = async (label, picture) => {
      for (const [width, height] of [[390, 632], ...SIZES]) {
        await page.setViewportSize({ width, height });
        await page.waitForTimeout(60);
        looked++;
        for (const b of await se(audit)) problems.push(`${label} at ${width}×${height}: ${b}`);
        if (height === 632 || width === 320) await page.screenshot({ path: `${out}/uzak-${picture}-${width}.png` });
      }
      await page.setViewportSize({ width: 390, height: 632 });
      await page.waitForTimeout(80);
    },
    press = async (sel) => {
      const b = page.locator(sel).first();
      await b.scrollIntoViewIfNeeded();
      await b.tap();
      await page.waitForTimeout(300);
    };
  await se(() => window.__se.git("kadikoy"));
  await se(() => window.__se.git("daramcik"));
  await se(() => {
    const s = window.__se, p = s.world().player;
    s.skipTo(11 * 60);
    Object.assign(p, { money: 2000000, hunger: 10, energy: 95, thirst: 0 });
    s.open("svc:emlak");
  });
  await page.waitForTimeout(300);
  await press('[data-svc="go:semtev:kadikoy"]');
  assert.match(await page.textContent("#panel"), /Kadıköy · satılık/);
  await page.locator('[data-svc="al:ev.kadikoy.2"]').scrollIntoViewIfNeeded();
  await look("what is for sale there", "satilik");
  await press('[data-svc="al:ev.kadikoy.2"]');
  await press('[data-svc="al:ev.kadikoy.4"]');
  assert.equal(await se(() => window.__se.world().player.props.length), 2);
  await look("a deed", "tapu");
  for (let i = 0; i < 4 && (await se(() => !document.querySelector("#panel").hidden)); i++) await page.keyboard.press("Escape");
  await se(() => window.__se.phone("mulk"));
  await page.waitForTimeout(300);
  await look("everything one owns, and the three", "mudurler");
  await press('[data-ph="mudurtut:cuneyt"]');
  assert.ok(await se(() => window.__se.world().player.mudur?.id === "cuneyt"));
  await se(() => {
    const s = window.__se.world().player.mudur;
    Object.assign(s, { fazla: 240, ay: { gelir: 4100, gider: 1320, pay: 328, fazla: 0, not: ["Kadıköy · Ihlamur Apartmanı · 2+1: damlayan musluk. Usta geldi, ₺145."] }, son: { gelir: 4100, gider: 150, pay: 328 } });
    window.__se.phone("mulk");
  });
  await page.waitForTimeout(300);
  await page.locator('[data-ph="mudurhesap"]').scrollIntoViewIfNeeded();
  await look("the manager", "mudur");
  await press('[data-ph="mudurhesap"]');
  await look("his books", "defter");
  await press('[data-ph="mulkum:ev.kadikoy.2"]');
  await look("one of them", "daire");
  assert.match(await page.textContent("#panel, #phone").catch(() => page.textContent("body")), /önce oraya gitmen gerek/);
  for (let i = 0; i < 4 && (await se(() => !document.querySelector("#panel").hidden)); i++) await page.keyboard.press("Escape");
  // in another quarter one has another name
  await se(() => {
    const p = window.__se.world().player;
    Object.assign(p.stats, { itibar: 62, taninirlik: 38 });
    p.law.heat = 40;
  });
  await se(() => window.__se.git("kadikoy"));
  assert.ok((await se(() => window.__se.world().player.stats.itibar)) < 30);
  await se(() => window.__se.open("journal", "self"));
  await page.waitForTimeout(300);
  await page.getByText(/her yerde ayrıdır/).first().scrollIntoViewIfNeeded();
  await look("the names one has", "ad");
  for (let i = 0; i < 4 && (await se(() => !document.querySelector("#panel").hidden)); i++) await page.keyboard.press("Escape");
  // the corner there, of an evening: who stands at it, what is said, and what it comes to
  await se(() => {
    const s = window.__se, p = s.world().player;
    s.skipTo(20 * 60 + 30);
    Object.assign(p, { x: 73.4, y: 17.1, seat: null, held: null, sleepUntil: 0, hunger: 10, energy: 95 });
    p.law.racon = 30;
    p.law.heat = 0;
  });
  await page.waitForTimeout(600);
  assert.equal(await se(() => window.__se.target()?.id), "yerkose");
  await look("the corner", "kose");
  await se(() => window.__se.open("svc:yerkose"));
  await page.waitForTimeout(300);
  await press('[data-svc="selam"]');
  await look("what is said there", "selam");
  await press('[data-svc="iste"]');
  await page.waitForFunction(() => window.__se.world().fight?.why === "yer", null, { timeout: 5000 });
  await page.waitForTimeout(900);
  await look("over the corner", "kavga");
  const errors = errs.slice();
  await ctx.close();
  return { looked, problems, errors };
}
