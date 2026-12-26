// The dogs, with a finger: run by bot.mjs and tour.mjs. One of the street is stroked, fed and walks along; it sits before the door of an evening and is let
// in; it is taken out and brought back; and everything that comes up with it is put on the page and looked at, on the smallest screens as well.
import assert from "node:assert/strict";
import { join } from "node:path";
import { HALLER_K } from "../../src/games/social-engine/world/people/kopek.ts";
import { SIZES, audit } from "./phone.mjs";
import { life } from "./road.mjs";
import { misread } from "./worst.mjs";

const SMALL = [[320, 568], [667, 375]],
  DAY = 1440;

export async function kopekChecks(browser, base, out) {
  const problems = [];
  let looked = 0,
    met = 0;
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
      if (picture) await page.screenshot({ path: join(out, `kopek-${picture}.png`) });
    },
    shut = async () => {
      await se(() => {
        window.__se.world().player.career.at = null;
        if (document.querySelector("#panel .an") && !document.querySelector("#panel").hidden) window.__se.open("mesai");
      });
      for (let i = 0; i < 4 && (await page.locator("#panel").isVisible()); i++) {
        await page.keyboard.press("Escape");
        await page.waitForTimeout(80);
      }
    },
    put = async (m, at, more = {}) => {
      await shut();
      await se(([m, at, more]) => {
        const w = window.__se.world(),
          p = w.player;
        w.tick = (m - 300) * 20 - 4;
        w.toast = w.convo = w.fight = w.chase = w.over = null;
        w.weather = { kind: "clear", from: 0, to: 0 };
        for (const n of w.npcs) Object.assign(n, { hidden: n.home, path: [], pi: 0, goal: null, tram: null, act: { type: "rest", until: m + 200, data: undefined, spot: undefined } });
        Object.assign(p, { held: null, sleepUntil: 0, seat: null, on: null, hunger: 10, energy: 90, money: 400, x: at[0], y: at[1] });
        window.__sus();
        p.rent.due = 1e12;
        p.service.st = "yapti";
        p.done.adim = 1;
        Object.assign(p, more);
      }, [m, at, more]);
      // the minute that was set, not one more than whatever is read after it: something may come up in it and hold the clock
      await page.waitForFunction((m) => window.__se.minute() >= m, m, { timeout: 20000 });
    },
    /** The dog of that name, lying beside the player. */
    lie = (id, dx = 0.9) => se(([id, dx]) => {
      const w = window.__se.world(),
        c = w.dogs.find((z) => z.id === id);
      Object.assign(c, { x: w.player.x + dx, y: w.player.y, path: [], pi: 0, act: "sit", until: window.__se.minute() + 60, fx: dx > 0 ? -1 : 1, iz: [] });
    }, [id, dx]);

  // ---- on the pavement: a hand, a handful, and along it comes ----
  await put(20 * DAY + 12 * 60, [30.5, 15.5]);
  await se(() => {
    for (const c of window.__se.world().cats) Object.assign(c, { x: 9.5, y: 19.5, path: [], pi: 0, act: "nap", until: 1e12 });
  });
  await lie("tarcin");
  await page.waitForTimeout(300);
  assert.match(await page.textContent("#prompt"), /Sev/);
  await look("a dog in the street", "sokak", SMALL);
  await page.tap("#prompt");
  await page.waitForTimeout(200);
  assert.ok(await se(() => !!window.__se.world().player.mah?.besle), "a hand on its head");
  await se(() => (window.__se.world().player.inv.mama = 5));
  await lie("tarcin");
  await page.waitForTimeout(300);
  assert.match(await page.textContent("#prompt"), /Doyur/);
  await page.tap("#prompt");
  await page.waitForTimeout(200);
  assert.equal(await se(() => window.__se.world().player.inv.mama), 4);
  await se(() => (window.__se.world().player.mx = 1));
  await se(() => window.__se.speed(2));
  await page.keyboard.down("KeyD");
  await page.waitForTimeout(1600);
  await page.screenshot({ path: join(out, "kopek-yaninda.png") });
  await page.keyboard.up("KeyD");
  await se(() => window.__se.speed(1));
  const gap = await se(() => {
    const w = window.__se.world(),
      c = w.dogs.find((z) => z.id === "tarcin");
    return [Math.hypot(c.x - w.player.x, c.y - w.player.y), w.player.x];
  });
  assert.ok(gap[0] < 3 && gap[1] > 32, `it has come along: ${gap}`);

  // ---- before the door ----
  await put(21 * DAY + 19 * 60 + 20, [24.5, 20.5]);
  const scene = async (id, what, picture = "") => {
    const text = await se(([id, what]) => {
      window.__se.world().player.career.at = { k: "mah", id, m: window.__se.minute(), what, step: 0, ...(what === "kapida" || what === "kveda" ? { score: 1 } : {}) };
      window.__se.open("mesai");
      return document.querySelector("#panel").textContent;
    }, [id, what]);
    assert.doesNotMatch(text, /[{}]|undefined|NaN/, `${id}: ${text.slice(0, 200)}`);
    assert.ok(text.length > 60, id);
    await look(id, picture, SMALL);
    met++;
  };
  await scene("kapida:komur", "kapida", "kapida");
  await page.locator("#panel [data-w^='yol:']").first().tap();
  await page.waitForTimeout(150);
  await page.locator("#panel [data-w='kapat']").tap();
  await page.waitForTimeout(150);
  assert.equal(await se(() => window.__se.world().player.mah.kopek?.id), "komur", "it lives here now");
  await se(() => {
    const w = window.__se.world();
    w.player.mah.kedi ??= { id: w.cats[1].id, m: 0, yas: 900, sev: 62, iyi: 81, ac: 20, kum: 44, mama: 6, tur: "iyi", oyun: 0, asi: 30, had: {}, next: 1e12 };
    w.player.mah.kopek.next = 1e12;
  });
  for (const t of HALLER_K) await scene(`kopek:${t.id}`, t.id, t.id);
  await scene("kveda:", "kveda", "veda");
  await shut();

  // ---- its page, and in the room ----
  await se(() => window.__se.open("svc:kopek"));
  await page.waitForTimeout(150);
  assert.match(await page.textContent("#panel"), /1123/);
  await look("the dog's page", "sayfa");
  await page.locator('#panel [data-svc="asi"]').tap();
  await page.waitForTimeout(150);
  assert.ok((await se(() => window.__se.world().player.mah.kopek.asi)) > 0);
  await shut();
  await put(22 * DAY + 10 * 60, [10.5, 5.5]);
  await lie("komur", 1);
  await se(() => (window.__se.world().player.mah.kopek.yuru = 0));
  await page.waitForTimeout(900);
  assert.match(await page.textContent("#prompt"), /Gezdir/);
  await page.screenshot({ path: join(out, "kopek-evde.png") });
  await page.tap("#prompt");
  await page.waitForTimeout(200);
  assert.equal(await se(() => window.__se.world().dogs.find((c) => c.id === "komur").act), "yan", "out it goes");
  // It must still be ready to go after a real minute boundary, even if we have yet to move.
  const indoors = await se(() => window.__se.minute());
  await page.waitForFunction((m) => window.__se.minute() >= m + 2, indoors, { timeout: 20000 });
  assert.equal(await se(() => window.__se.world().dogs.find((c) => c.id === "komur").act), "yan", "the lead stays on while we get to the door");
  assert.equal(await se(() => window.__se.world().player.mah.kopek.yuru), 0, "no time on the pavement yet");
  await ctx.close();
  return { met, looked, problems, errors: errs };
}
