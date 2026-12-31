// Moving house to another quarter, on the real page: the agent's list, the lorry in the morning, the plate on the stairs, the new door, the room with
// one's own things in it, the map that says where one lives now, and the paper on the door for the way back.
import assert from "node:assert/strict";
import { SIZES, audit } from "./phone.mjs";
import { life } from "./road.mjs";

export async function tasinmaChecks(browser, base, out) {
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
        if (height === 632 || width === 320) await page.screenshot({ path: `${out}/tasinma-${picture}-${width}.png` });
      }
      await page.setViewportSize({ width: 390, height: 632 });
      await page.waitForTimeout(80);
    },
    answer = async (label, picture, pick) => {
      await page.waitForFunction(() => window.__se.world().player.career.at?.k === "tasin" && !document.querySelector("#panel").hidden, null, { timeout: 60000 });
      await page.waitForTimeout(300);
      await look(label, picture);
      await page.locator('#panel [data-w^="yol:"]').nth(pick).tap();
      await page.waitForTimeout(500);
      const on = page.locator('#panel [data-w="kapat"]');
      if (await on.count()) await on.tap();
      await page.waitForTimeout(300);
    };
  await se(() => window.__se.git("kadikoy"));
  await se(() => window.__se.git("daramcik"));
  await se(() => {
    const s = window.__se, w = s.world(), p = w.player;
    s.skipTo(11 * 60);
    Object.assign(p, { money: 9000, hunger: 10, energy: 95, thirst: 0 });
    w.npcs.find((n) => n.id === "nuri").rel.player = 45;
    p.house.box.push("kitaplik", "berjer", "lamba");
    s.open("svc:emlak");
  });
  await page.waitForTimeout(300);
  await page.locator('[data-svc="go:semtev:kadikoy"]').scrollIntoViewIfNeeded();
  await look("the agent's table", "masa");
  await page.locator('[data-svc="go:semtev:kadikoy"]').tap();
  await page.waitForTimeout(300);
  assert.match(await page.textContent("#panel"), /Kadıköy · kiralık/);
  assert.match(await page.textContent("#panel"), /Kadıköy · satılık/);
  await page.locator('[data-svc="tasin:1:kadikoy"]').scrollIntoViewIfNeeded();
  await look("the agent's list", "emlak");
  await page.locator('[data-svc="tasin:1:kadikoy"]').tap();
  await page.waitForTimeout(300);
  assert.ok(await se(() => window.__se.world().player.tasin?.to === "kadikoy"), "signed");
  await look("the contract", "kontrat");
  for (let i = 0; i < 4 && (await se(() => !document.querySelector("#panel").hidden)); i++) await page.keyboard.press("Escape");
  // the next morning, a minute before nine, at one's own door
  await se(() => {
    const s = window.__se, w = s.world(), p = w.player;
    s.skipTo(8 * 60 + 58);
    const [x, y] = s.home();
    Object.assign(p, { x, y, seat: null, held: null, sleepUntil: 0, hunger: 10, energy: 95, thirst: 0 });
    w.convo = null;
  });
  // the lorry comes by itself, and so does what follows it
  await se(() => window.__se.sakin(false));
  await answer("the lorry", "kamyon", 1);
  await answer("leave is taken", "veda", 0);
  await answer("the new door", "yeni", 1);
  await se(() => window.__se.sakin(true));
  assert.equal(await se(() => window.__se.world().place), "kadikoy");
  await se(() => {
    const s = window.__se, p = s.world().player, [x, y] = s.home(true);
    Object.assign(p, { x, y, hunger: 10, energy: 95, held: null, sleepUntil: 0 });
  });
  await page.waitForTimeout(700);
  assert.match(await page.textContent("#mini-label"), /Evin/);
  await look("the first evening at home", "oda");
  await se(() => window.__se.open("map"));
  await page.waitForTimeout(300);
  assert.match(await page.textContent("#panel"), /Evin/);
  await look("the map of where one lives", "harita");
  await page.keyboard.press("Escape");
  await se(() => {
    window.__se.skipTo(12 * 60);
    window.__se.open("svc:emlak");
  });
  await page.waitForTimeout(300);
  assert.match(await page.textContent("#panel"), /oturduğun yer/);
  await look("the paper on the door", "ilan");
  await page.locator('[data-svc="go:semtev:daramcik"]').scrollIntoViewIfNeeded();
  await page.locator('[data-svc="go:semtev:daramcik"]').tap();
  await page.waitForTimeout(300);
  assert.match(await page.textContent("#panel"), /Daramcık · kiralık/);
  // put away here, and taken up again here
  await page.keyboard.press("Escape");
  await page.reload();
  await page.waitForFunction(() => window.__se);
  await page.locator("#continue").tap();
  await page.waitForFunction(() => window.__se.world(), null, { timeout: 15000 });
  assert.equal(await se(() => window.__se.world().player.home.semt), "kadikoy");
  const errors = errs.slice();
  await ctx.close();
  return { looked, problems, errors };
}
