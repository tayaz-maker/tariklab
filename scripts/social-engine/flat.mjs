// The flat and the wardrobe, used the way a hand uses them: run by bot.mjs. A box is opened and its thing put on the lit
// floor, refused where it would shut somebody in, picked up again, sold; the rest find their own places; the armchair is
// sat in; a jacket is put on in front of the mirror; a friend comes round and is given tea.
import assert from "node:assert/strict";
import { join } from "node:path";
import { SIZES, audit } from "./phone.mjs";
import { life } from "./road.mjs";

export async function flatChecks(browser, base, out) {
  const report = {};
  // ---- a phone in the hand ----
  {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true }),
      { page, errs, se } = await life(ctx, base, true),
      problems = [];
    let looked = 0;
    const look = async (label, floor = false) => {
      await page.waitForTimeout(260);
      for (const [width, height] of SIZES) {
        await page.setViewportSize({ width, height });
        await page.waitForTimeout(floor ? 700 : 60); // the camera takes a moment to settle on the room
        looked++;
        for (const b of await se(audit)) problems.push(`${label} at ${width}×${height}: ${b}`);
        if (floor)
          for (const b of await se(() => {
            // every tile of the floor can be touched: none lies under the bar or off the screen
            const bar = document.querySelector("#decor").getBoundingClientRect(),
              bad = [];
            for (const [x, y] of [[8.1, 3.4], [13.9, 3.4], [8.1, 8.9], [13.9, 8.9]]) {
              const [sx, sy] = window.__se.toScreen(x, y);
              if (sx < 0 || sy < 0 || sx > innerWidth || sy > innerHeight) bad.push(`the floor at ${x},${y} is off the screen`);
              else if (sx > bar.left && sx < bar.right && sy > bar.top && sy < bar.bottom) bad.push(`the floor at ${x},${y} is under the bar`);
            }
            return bad;
          })) problems.push(`${label} at ${width}×${height}: ${b}`);
      }
      await page.setViewportSize({ width: 390, height: 844 });
      await page.waitForTimeout(floor ? 700 : 60);
    };
    const floorTap = async (x, y) => {
      const [sx, sy] = await se(([x, y]) => window.__se.toScreen(x, y), [x, y]);
      await page.touchscreen.tap(sx, sy);
      await page.waitForTimeout(120);
    };
    await se(() => {
      const p = window.__se.world().player;
      p.x = 10.5;
      p.y = 5.5;
      p.money = 4000;
      p.house.box.push("tv", "hali", "lamba", "bitki", "berjer", "pikap", "camasir", "kedi");
      p.house.rev++;
    });
    await page.waitForSelector("#arrange:not([hidden])");
    await page.waitForTimeout(900);
    await page.tap("#arrange");
    await page.waitForSelector("#decor:not([hidden])");
    const at = await se(() => window.__se.minute());
    await look("arranging the flat", true);
    await page.tap('[data-d="al:tv"]');
    await look("a television in the hand", true);
    await page.screenshot({ path: join(out, "phone-decor.png") });
    await floorTap(8.6, 3.6); // the bed is there
    assert.match(await page.textContent("#decor"), /Oraya olmaz/);
    await floorTap(10.5, 3.5);
    assert.deepEqual(await se(() => window.__se.world().player.house.items.map((i) => [i.k, i.x, i.y])), [["tv", 10, 3]], "it stands where the finger was");
    await floorTap(10.5, 3.5);
    assert.match(await page.textContent("#decor"), /Televizyon/, "and a touch picks it up again");
    await floorTap(10.5, 5.5);
    assert.deepEqual(await se(() => window.__se.world().player.house.items.map((i) => [i.k, i.x, i.y])), [["tv", 10, 5]]);
    const cash = await se(() => window.__se.world().player.money);
    await page.tap('[data-d="al:camasir"]');
    await page.locator('[data-d^="sat"]').first().tap();
    assert.ok((await se(() => window.__se.world().player.money)) > cash, "what nobody wants goes to the second-hand man");
    await page.tap('[data-d="hepsi"]');
    assert.equal(await se(() => window.__se.world().player.house.box.length), 0, "the rest find their own places");
    assert.equal(await se(() => window.__se.minute()), at, "and no time has passed");
    await page.tap('[data-d="bitti"]');
    await page.waitForSelector("#hud", { state: "visible" });
    // sit down in the armchair
    await se(() => {
      const w = window.__se.world(),
        p = w.player,
        i = p.house.items.find((q) => q.k === "berjer"),
        free = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => [i.x + a + 0.5, i.y + b + 0.5]).find(([x, y]) => x > 8 && x < 14 && y > 3 && y < 9 && window.__se.free(x, y)); // inside the flat
      [p.x, p.y] = free;
      w.npcs.forEach((n) => (n.hidden = "away"));
    });
    await page.waitForFunction(() => window.__se.target()?.kind === "use", null, { timeout: 3000 }).catch(async () => assert.fail(`the armchair is not within reach: ${JSON.stringify(await se(() => [window.__se.target(), window.__se.world().player.x, window.__se.world().player.y, window.__se.world().player.house.items]))}`));
    await page.waitForTimeout(200);
    await page.tap("#prompt");
    await page.waitForFunction(() => window.__se.world().player.held === "ev" || window.__se.world().player.house.used.berjer !== undefined);
    // the wardrobe
    await se(() => {
      const p = window.__se.world().player;
      window.__se.skipTo(780);
      window.__se.world().convo = null;
      for (const [k, col] of [["gomlek", 1], ["deri", 0], ["mont", 4], ["kumas", 3], ["gozluk", 0], ["kasket", 0], ["takim", 5], ["kapuson", 9], ["forma", 3], ["esofman", 2], ["atki", 1]]) p.closet.has.push({ id: p.closet.next++, k, col });
      p.closet.kir = 40;
      window.__se.open("closet");
    });
    await look("the wardrobe");
    const looks = await se(() => JSON.stringify(window.__se.world().player.look));
    const jacket = await se(() => window.__se.world().player.closet.has.find((g) => g.k === "deri").id);
    await page.locator(`[data-wear="${jacket}"]`).tap();
    assert.notEqual(await se(() => JSON.stringify(window.__se.world().player.look)), looks, "the figure wears what was touched");
    await page.waitForTimeout(150);
    await page.screenshot({ path: join(out, "phone-closet.png") });
    await page.locator('[data-wear="yika"]').tap();
    assert.ok(await se(() => window.__se.world().player.closet.kir < 8));
    await page.locator("#panel .x").tap();
    // a friend in the room, and what a host can say
    await se(() => {
      const w = window.__se.world(),
        p = w.player,
        n = w.npcs.find((q) => q.id === "nuri");
      p.inv.erzak = 4;
      p.x = 9.5;
      p.y = 8;
      Object.assign(n, { x: 9.5, y: 6.5, hidden: null, path: [], act: { type: "visit", until: window.__se.minute() + 60 } });
      p.house.guest = { who: "nuri", until: window.__se.minute() + 60, did: [] };
    });
    await page.waitForFunction(() => window.__se.target()?.kind === "npc", null, { timeout: 3000 }).catch(async () => assert.fail(`nobody to talk to: ${JSON.stringify(await se(() => [window.__se.target(), window.__se.world().player.x, window.__se.world().player.y, window.__se.world().npcs.find((n) => n.id === "nuri")]))}`));
    await page.waitForTimeout(200);
    await page.tap("#prompt");
    await page.waitForSelector("#talk:not([hidden])", { timeout: 3000 });
    await page.waitForTimeout(900); // the goal card nods when somebody new has been met
    await look("a guest in the room");
    await page.screenshot({ path: join(out, "phone-guest.png") });
    const tea = page.locator('[data-opt="misafir:cay"]');
    assert.equal(await tea.count(), 1, "tea can be offered");
    await tea.tap();
    await page.waitForFunction(() => !document.querySelector('[data-opt="misafir:cay"]') && window.__se.world().player.house.guest.did.includes("cay"), null, { timeout: 3000 }); // and once is enough
    assert.deepEqual(problems, [], problems.join("\n"));
    assert.deepEqual([...errs, ...(await se(() => window.__se.errors()))], [], "no errors at home");
    report.looks = looked;
    await ctx.close();
  }
  // ---- a mouse ----
  {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 810 } }),
      { page, errs, se } = await life(ctx, base, false);
    await se(() => {
      const p = window.__se.world().player;
      p.x = 10.5;
      p.y = 5.5;
      p.house.box.push("kitaplik");
      p.house.rev++;
    });
    await page.waitForSelector("#arrange:not([hidden])");
    await page.waitForTimeout(700);
    await page.click("#arrange");
    await page.waitForTimeout(700);
    await page.click('[data-d="al:kitaplik"]');
    const [x, y] = await se(() => window.__se.toScreen(10.5, 3.5));
    await page.mouse.move(x, y);
    await page.waitForTimeout(150);
    await page.screenshot({ path: join(out, "desk-decor.png") });
    await page.mouse.click(x, y);
    assert.equal(await se(() => window.__se.world().player.house.items.length), 1);
    await page.keyboard.press("Escape");
    await page.waitForTimeout(150);
    assert.equal(await se(() => document.body.classList.contains("in-decor")), false, "Esc puts the hands back in the pockets");
    // the keys work again, and the bookcase is in the way
    await se(() => {
      const p = window.__se.world().player;
      p.x = 10.5;
      p.y = 4.6;
      p.hunger = 10;
      p.energy = 90;
    });
    await page.keyboard.down("KeyW");
    await page.waitForTimeout(500);
    await page.keyboard.up("KeyW");
    assert.ok(await se(() => window.__se.world().player.y > 4), "one does not walk through a bookcase");
    assert.deepEqual([...errs, ...(await se(() => window.__se.errors()))], [], "no errors with a mouse");
    await ctx.close();
  }
  return report;
}
