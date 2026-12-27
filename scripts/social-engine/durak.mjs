// Where the stops are, for whoever is looking for one: the signs in the street, the small ones at the edge of the picture, both maps, and the page on which one
// says where one wants to be and is walked to the stop (src/games/social-engine/render/durak.ts, ui/street/semtler.ts).
import assert from "node:assert/strict";
import { SIZES, audit } from "./phone.mjs";
import { life } from "./road.mjs";

export async function durakChecks(browser, base, out, yerler = ["kadikoy", "adalar"]) {
  const problems = [];
  let looked = 0, ok = 0;
  const ctx = await browser.newContext({ viewport: { width: 390, height: 632 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true }),
    { page, errs, se } = await life(ctx, base, true),
    look = async (label, picture, sizes = [[390, 632], ...SIZES]) => {
      for (const [width, height] of sizes) {
        await page.setViewportSize({ width, height });
        await page.waitForTimeout(140);
        looked++;
        for (const b of await se(audit)) problems.push(`${label} at ${width}×${height}: ${b}`);
        await page.screenshot({ path: `${out}/durak-${picture}-${width}.png` });
      }
      await page.setViewportSize({ width: 390, height: 632 });
      await page.waitForTimeout(80);
    },
    koy = (x, y, tod = 640) => se(([x, y, tod]) => {
      const s = window.__se, w = s.world();
      s.skipTo(tod);
      window.__sus?.();
      w.fight = w.convo = null;
      w.player.career.at = null;
      Object.assign(w.player, { x, y, seat: null, held: null, sleepUntil: 0, energy: 90, hunger: 10, thirst: 0, bladder: 0, money: 900 });
    }, [x, y, tod]),
    /** Pressed on the map, walked to, and the page that opens there. */
    varinca = async (id) => {
      await se(() => window.__se.speed(12));
      await page.waitForFunction((id) => document.querySelector("#panel")?.dataset.page === `svc:${id}` && !document.querySelector("#panel").hidden, id, { timeout: 90_000 });
      await se(() => window.__se.speed(1));
    };
  for (const yer of ["daramcik", ...yerler]) {
    await se((k) => window.__se.git(k), yer);
    const l = await se((k) => window.__se.kapilar(k).map((q) => [q.tur, q.x, q.y]), yer);
    // beside every stop, by day; the first of them at night as well
    for (const [i, [tur, x, y]] of l.entries()) {
      await koy(x + (x > 60 ? -3 : 3), y);
      await page.waitForTimeout(300);
      await look(`${yer}, ${tur}`, `${yer}-${i}`, [[390, 632]]);
    }
    // from the middle of the street, far from most of them: an arrow for the nearest, in a place of its own
    await koy(58.5, 25.5, 1290);
    // (a day of the calendar may have something to ask: it is answered and walked past)
    await page.waitForTimeout(500);
    for (let i = 0; i < 4 && (await page.locator("#panel:not([hidden])").count()); i++) {
      await page.locator("#panel button").last().tap();
      await page.waitForTimeout(300);
    }
    await koy(58.5, 25.5, 1290);
    await page.waitForTimeout(500);
    await look(`${yer}, uzaktan`, `${yer}-uzak`);
    ok += await se(() => [...document.querySelectorAll("#stops > div")].filter((e) => !e.hidden && !e.parentElement.hidden).length);
    await se(() => window.__se.open("map"));
    await look(`${yer}, harita`, `${yer}-harita`);
    const kac = await page.locator("#panel [data-durak^=kapi-]").count();
    assert.ok(kac >= 1 && kac <= l.length, `${yer}: haritada ${kac} çıkış yazıyor, ${l.length} kapı var`);
    await page.locator('#panel [data-a="semtler"]').tap();
    await page.waitForTimeout(150);
    for (const il of await page.locator("#panel [data-il]").evaluateAll((q) => q.map((e) => e.dataset.il))) {
      await page.locator(`#panel [data-il="${il}"]`).tap();
      await page.waitForTimeout(120);
      await look(`${yer}, nereye: ${il}`, `${yer}-nereye-${il}`);
      assert.ok((await page.locator("#panel [data-semt]").count()) >= 1, `${yer}: ${il} için yol yok`);
    }
    await page.locator("#panel .x").tap();
    await page.waitForTimeout(150);
  }
  // somebody who wants to be in Kadıköy says so, and stands at the nearest stop with its page open; the way to Ulus begins with the coach to Çankaya
  await se(() => window.__se.git("daramcik"));
  for (const [to, il, sayfa, x] of [["kadikoy", "istanbul", "kapi:kadikoy", 36.5], ["ulus", "ankara", "kapi:cankaya", 112.5]]) {
    await koy(x, 11.5);
    await se(() => window.__se.open("semtler"));
    await page.locator(`#panel [data-il="${il}"]`).tap();
    const b = page.locator(`#panel [data-semt="${to}"]`);
    await b.scrollIntoViewIfNeeded();
    await b.tap();
    await varinca(sayfa);
    await look(`${to} için durakta`, `git-${to}`, [[390, 632]]);
    assert.ok((await page.locator('#panel [data-svc^="git:"]').count()) >= 1, `${to}: durakta gidecek bir şey yok`);
    await page.locator("#panel .x").tap();
    await page.waitForTimeout(200);
  }
  // a stop touched on the big map is walked to as well
  await koy(36.5, 11.5);
  await se(() => window.__se.open("map"));
  await page.waitForTimeout(150);
  const isaret = await se(() => {
    const q = window.__se.kapilar("daramcik").find((e) => e.tur === "durak");
    return window.__se.haritada(q.x, q.y);
  });
  await page.touchscreen.tap(isaret[0], isaret[1]);
  await varinca("kapi");
  await ctx.close();
  assert.ok(ok >= 3, `kenardaki işaretler: ${ok}`);
  if (errs.length) problems.push(...errs.slice(0, 5));
  assert.deepEqual(problems, []);
  return { looked };
}
