// The day's card, a parcel and a game on the pavement, with a finger: run by bot.mjs and tour.mjs. Three errands and a row of stamps at the top of the
// notebook; what can be sent to somebody from their page in the telephone; and stone, paper, scissors from the first word to the last hand.
import assert from "node:assert/strict";
import { join } from "node:path";
import { ISLER_K } from "../../src/games/social-engine/world/play/kart.ts";
import { SIZES, audit } from "./phone.mjs";
import { life } from "./road.mjs";
import { misread } from "./worst.mjs";

const SMALL = [[320, 568], [667, 375]],
  DAY = 1440;

export async function kartChecks(browser, base, out) {
  const problems = [];
  let looked = 0;
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true }),
    { page, errs, se } = await life(ctx, base, true),
    look = async (label, picture = "", sizes = SIZES) => {
      await page.waitForTimeout(sizes === SMALL ? 40 : 220);
      for (const [width, height] of sizes) {
        await page.setViewportSize({ width, height });
        await page.waitForTimeout(sizes === SMALL ? 30 : 70);
        looked++;
        for (const b of [...(await se(audit)), ...(await se(misread))]) problems.push(`${label} at ${width}×${height}: ${b}`);
      }
      await page.setViewportSize({ width: 390, height: 844 });
      if (picture) await page.screenshot({ path: join(out, `kart-${picture}.png`) });
    },
    shut = async () => {
      for (let i = 0; i < 4 && (await page.locator("#panel").isVisible()); i++) {
        await page.keyboard.press("Escape");
        await page.waitForTimeout(80);
      }
    },
    put = async (m) => {
      await se((m) => {
        const w = window.__se.world(),
          p = w.player;
        w.tick = (m - 300) * 20 - 4;
        w.toast = w.convo = w.fight = w.chase = w.over = null;
        w.weather = { kind: "clear", from: 0, to: 0 };
        for (const n of w.npcs) Object.assign(n, { hidden: n.id === "burak" ? null : n.home, path: [], pi: 0, goal: null, tram: null, act: { type: n.id === "burak" ? "idle" : "rest", until: m + 200, data: undefined, spot: undefined } });
        const n = w.npcs.find((q) => q.id === "burak");
        Object.assign(n, { x: 31.6, y: 15.5 });
        n.rel.player = 34;
        if (!p.phone.who.includes("burak")) p.phone.who.push("burak");
        Object.assign(p, { held: null, sleepUntil: 0, seat: null, on: null, hunger: 10, energy: 90, money: 400, x: 30.5, y: 15.5 });
        window.__sus();
        p.rent.due = 1e12;
        p.service.st = "yapti";
        p.done.adim = 1;
      }, m);
      // the minute that was set, not one more than whatever is read after it: something may come up in it and hold the clock
      await page.waitForFunction((m) => window.__se.minute() >= m + 5, m, { timeout: 20000 });
    };

  // ---- the card, at the top of the notebook: every errand there is, in every state ----
  await put(20 * DAY + 12 * 60);
  assert.ok(await se(() => !!window.__se.world().player.mah?.kart), "a card in every pocket");
  for (let i = 0; i < ISLER_K.length; i += 3) {
    await se(([l, i]) => {
      Object.assign(window.__se.world().player.mah.kart, { l, b: l.map(() => 0), ok: i % 8, muhur: i % 12 });
      window.__se.open("journal", "goals");
    }, [ISLER_K.slice(i, i + 3).map(([id]) => id), i]);
    await page.waitForSelector("#panel .kart");
    await look(`the card, ${i}`, i === 3 ? "defter" : "", i === 3 ? SIZES : SMALL);
  }
  await shut();

  // ---- a parcel for Burak ----
  await page.locator('.keys button[data-key="KeyT"]').tap();
  await page.waitForSelector("#panel .phone");
  if (await page.locator('#panel [data-ph="app:home"]').count()) await page.locator('#panel [data-ph="app:home"]').first().tap();
  await page.locator('#panel [data-ph="app:rehber"]').first().tap();
  await page.locator('#panel [data-ph="kisi:burak"]').first().tap();
  await look("a card in the telephone", "", SMALL);
  await page.locator('#panel [data-ph="hediye:burak"]').tap();
  await page.waitForTimeout(150);
  await look("what can be sent", "hediye");
  await page.locator('#panel [data-ph^="paketle:burak:lokum"]').tap();
  await page.waitForTimeout(150);
  assert.match(await page.textContent("#panel .ph-said"), /Kurye/);
  await look("on its way", "yolda", SMALL);
  await page.locator('#panel [data-ph="kapa"]').tap();
  await se(() => {
    window.__se.world().player.mah.yolda[0].m = window.__se.minute();
  });
  await page.waitForFunction(() => !window.__se.world().player.mah.yolda?.some((x) => !x.geri), null, { timeout: 30000 });
  assert.ok(await se(() => window.__se.world().player.mah.f["hd:burak:lokum"] > 0), "one knows now how he takes it");

  // ---- stone, paper, scissors ----
  await put(21 * DAY + 12 * 60);
  // In life 915609560 Sarman walks between the hand and Burak. Pet him, then walk up to Burak.
  const pets = await se(() => {
    const s = window.__se, w = s.world(), cat = w.cats.find((c) => c.id === "sarman");
    Object.assign(cat, { x: w.player.x, y: w.player.y, act: "nap", path: [], pi: 0, until: s.minute() + 10 });
    return w.player.pets;
  });
  await page.waitForFunction(() => window.__se.target()?.id === "sarman" && document.querySelector("#prompt").innerText.includes("Sarman"));
  await page.tap("#prompt");
  await page.waitForFunction((n) => window.__se.world().player.pets === n + 1, pets);
  await se(() => window.__se.goto(31.6, 15.5));
  await page.waitForFunction(() => window.__se.arrived());
  // (on a slow machine the button may still be the last place's when a fifth of a second is over)
  await page.waitForFunction(() => window.__se.target()?.id === "burak" && !document.querySelector("#prompt").hidden && document.querySelector("#panel").hidden, null, { timeout: 30000 });
  await page.waitForTimeout(200);
  assert.match(await page.innerText("#prompt"), /Burak/);
  await page.tap("#prompt");
  await page.waitForSelector("#talk .opts button");
  assert.equal(await se(() => window.__se.world().convo?.npc), "burak");
  for (let i = 0; i < 3 && !(await page.locator('#talk [data-opt="tkm"]').count()); i++) {
    await page.locator("#talk .opts button").first().tap();
    await page.waitForTimeout(300);
  }
  await page.locator('#talk [data-opt="tkm"]').tap();
  await page.waitForSelector("#panel .an-yol [data-w^='yol:']");
  await look("the first hand", "el");
  for (let i = 0; i < 12 && (await se(() => !!window.__se.world().player.career.at)); i++) {
    await page.locator("#panel [data-w^='yol:']").nth(i % 3).tap();
    await page.waitForTimeout(200);
    if (i === 0) await look("the second", "el2", SMALL);
  }
  assert.ok(await se(() => window.__se.world().player.done.tkm === 1));
  await look("over", "son", SMALL);
  await page.locator("#panel [data-w='kapat']").tap();
  await page.waitForSelector("#panel", { state: "hidden" });
  await ctx.close();
  return { looked, problems, errors: errs };
}
