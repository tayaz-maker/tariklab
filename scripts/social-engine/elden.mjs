// The second-hand trade, used the way a hand uses it: run by bot.mjs. Its pages are measured at every size of phone, full
// and empty; then one thing is bought at somebody's door, put right at home, put up for sale, promised to whoever wrote
// and taken to them, by the telephone, the card and the round button alone.
import assert from "node:assert/strict";
import { join } from "node:path";
import { SIZES, audit } from "./phone.mjs";
import { life } from "./road.mjs";

export async function eldenChecks(browser, base, out) {
  const report = {},
    ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true }),
    { page, errs, se } = await life(ctx, base, true),
    problems = [];
  let looked = 0;
  const look = async (label) => {
    await page.waitForTimeout(260);
    for (const [width, height] of SIZES) {
      await page.setViewportSize({ width, height });
      await page.waitForTimeout(60);
      looked++;
      for (const b of await se(audit)) problems.push(`${label} at ${width}×${height}: ${b}`);
    }
    await page.setViewportSize({ width: 390, height: 844 });
  };
  /** A walk to a door ends either with the bell rung already, or with the round button saying that it can be. */
  const ring = async () => {
    for (let i = 0; i < 160; i++) {
      const at = await se(() => {
        if (!document.querySelector("#talk").hidden) return "open";
        const b = document.querySelector("#prompt");
        return b?.getClientRects().length && /Zili çal/.test(b.getAttribute("aria-label") ?? "") ? "bell" : "";
      });
      if (at === "open") return;
      if (at) await page.tap("#prompt", { timeout: 1200 }).catch(() => undefined); // it may have been rung in the meantime
      await page.waitForTimeout(250);
    }
    assert.fail("nobody came to the door");
  };
  const elden = () => se(() => JSON.parse(JSON.stringify(window.__se.world().player.elden)));
  // a morning on which nobody is parting with anything
  await se(() => {
    window.__se.world().player.elden.ads = [];
    window.__se.phone("elden");
  });
  await look("Elden with nothing in it");
  await page.tap('[data-ph="bende:1"]');
  await look("nothing of one's own");
  // and one on which everybody is: the longest names, the dearest things, a house full to the ceiling
  await se(() => {
    const w = window.__se.world(),
      e = w.player.elden,
      m = window.__se.minute();
    Object.assign(e, { n: 1234, made: 1234567.5, stars: [5, 5, 4, 5] });
    for (const [k, who, ask, told] of [["kamera", "muzeyyen", 165, 88], ["camasir", "nurettin", 99995, 66], ["dizustu", "songul", 1450, 94], ["cezve", "bayram", 5, 31], ["hali", "ilyas", 1400, 70]]) e.ads.push({ id: e.next++, k, who, ask, cond: told - 10, told, flaw: true, why: 0, since: m, until: m + 900, bak: 0, paz: false });
    for (const [k, x] of [["gitar", { flaw: true, cond: 9 }], ["kilim", { ask: 95, cond: 97, fixed: true }], ["buzdolabi", { deal: { who: "muzeyyen", price: 1234567, by: m + 1300, told: false } }], ["akordeon", { known: false }], ["seker", { hot: "nurettin", deal: undefined }]]) e.items.push({ id: e.next++, k, paid: 80, cond: 58, flaw: false, known: true, fixed: false, ask: 0, since: m, ...x });
    window.__se.phone("elden");
  });
  assert.equal(await page.locator('[data-ph^="ilanbak:"]').count(), 5);
  await look("Elden, full");
  await page.screenshot({ path: join(out, "elden-ads.png") });
  for (let i = 0; i < 5; i++) {
    await page.locator('[data-ph^="ilanbak:"]').nth(i).tap();
    await look(`advertisement ${i + 1}`);
    if (!i) await page.screenshot({ path: join(out, "elden-ad.png") });
    await page.locator(".ph-head button").first().tap();
  }
  await page.tap('[data-ph="bende:1"]');
  assert.equal(await page.locator('[data-ph^="mal:"]').count(), 5);
  await look("a house full of things");
  await page.screenshot({ path: join(out, "elden-own.png") });
  for (let i = 0; i < 5; i++) {
    await page.locator('[data-ph^="mal:"]').nth(i).tap();
    await look(`thing ${i + 1} of one's own`);
    await page.locator(".ph-head button").first().tap();
  }
  // one of them for good: the radio of somebody who is at home in the player's own street
  await se(() => {
    const w = window.__se.world(),
      p = w.player,
      m = window.__se.minute(),
      n = w.npcs.find((q) => q.id === "burak");
    p.elden = { ...p.elden, ads: [{ id: 7001, k: "radyo", who: "burak", ask: 25, cond: 50, told: 62, flaw: true, why: 0, since: m, until: m + 900, bak: 0, paz: false }], items: [], n: 0, made: 0, stars: [], go: 0, next: 8000 };
    p.phone.offers = [];
    p.rpg.attr.zihin = 10;
    p.money = 300;
    Object.assign(n, { hidden: n.home, path: [], pi: 0, goal: null, act: { type: "home", until: m + 5000 } });
    Object.assign(p, { x: 15.5, y: 9.7, seat: null, hunger: 10, energy: 95 });
    window.__se.phone("elden");
  });
  await page.tap('[data-ph="ilanbak:7001"]');
  await page.tap('[data-ph="git:7001"]');
  await page.waitForFunction(() => /Elden/.test(document.querySelector("#goal")?.textContent ?? ""), null, { timeout: 8000 }); // the card says where the walk goes
  await ring();
  await page.waitForTimeout(900);
  assert.equal(await page.locator("#talk-thing img").count(), 1, "the thing itself is held up to be seen");
  await look("at the door, looking something over");
  await page.screenshot({ path: join(out, "elden-door.png") });
  // looked over until it is seen what is wrong with it, then bought
  await page.locator('[data-opt^="elden:bak:"]').tap();
  await page.waitForTimeout(500);
  await look("a flaw found, or not");
  await page.locator('[data-opt^="elden:al:"]').tap();
  await page.waitForTimeout(300);
  const [mine] = (await elden()).items;
  assert.equal(mine?.k, "radyo", "carried off");
  assert.ok((await se(() => window.__se.world().player.money)) < 300);
  await page.locator("#talk-opts button").last().tap();
  await page.waitForSelector("#talk", { state: "hidden" });
  // home, an hour with a soldering iron
  await se(() => {
    const p = window.__se.world().player;
    p.x = 9.5;
    p.y = 6.5;
    window.__se.phone("mal", String(p.elden.items[0].id));
  });
  await page.tap('[data-ph^="onar:"]');
  assert.equal(await se(() => window.__se.world().player.held), "tamir");
  await page.waitForTimeout(500);
  await page.screenshot({ path: join(out, "elden-bench.png") });
  await page.waitForFunction(() => window.__se.world().player.held === null, null, { timeout: 40000 });
  await se(() => {
    const i = window.__se.world().player.elden.items[0];
    if (!i.fixed) Object.assign(i, { cond: 80, fixed: true, flaw: false, known: true }); // the dice may have said otherwise; tests/trade.test.ts looks at both
    window.__se.phone("mal", String(i.id));
  });
  await page.locator('[data-ph^="koy:"]').nth(1).tap();
  assert.ok((await elden()).items[0].ask > 0, "up for sale");
  // somebody writes; the answer is given from the message; it is taken to them
  await se(() => {
    const w = window.__se.world(),
      p = w.player,
      i = p.elden.items[0],
      m = window.__se.minute();
    p.phone.msgs = [{ id: p.phone.next++, from: "burak", m, text: "radyo duruyo mu? 40 veriyim", kind: "elden", ref: String(i.id), n: 40, until: m + 300, opts: [{ id: "ok", label: "Olur · ₺40" }, { id: "yok", label: "Olmaz" }] }];
    if (!p.phone.who.includes("burak")) p.phone.who.push("burak");
    window.__se.phone("konu", "burak");
  });
  await look("somebody wants to buy");
  await page.locator(".ph-act.reply").first().tap();
  assert.equal((await elden()).items[0].deal?.who, "burak");
  await page.tap('.ph-nav [data-ph="kapa"]');
  await page.waitForFunction(() => /götür/.test(document.querySelector("#goal")?.textContent ?? ""), null, { timeout: 4000 });
  const before = await se(() => window.__se.world().player.money);
  await page.tap("#goal");
  await ring();
  await page.waitForSelector('[data-opt^="elden:ver:"]');
  await page.locator('[data-opt^="elden:ver:"]').tap();
  await page.waitForTimeout(300);
  assert.ok((await se(() => window.__se.world().player.money)) >= before + 40, "paid at the door");
  assert.equal((await elden()).n, 1);
  assert.deepEqual(problems, []);
  assert.deepEqual(errs, []);
  report.looked = looked;
  await ctx.close();
  return report;
}
