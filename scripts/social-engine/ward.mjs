// The days inside and the money that cannot be shown, done with a finger: run by bot.mjs and tour.mjs. The door shuts, an evening comes, the
// time page takes one to the gate; every single thing that can come up in there, on the smallest screens; the tin, Münir's counter, Sabri's,
// and the crates from the quay to the green door, on foot and in a van.
import assert from "node:assert/strict";
import { join } from "node:path";
import { DAILY, FIRST, WARD } from "../../src/games/social-engine/world/crime/jail.ts";
import { PAWN, SHARK, STORE, TIN } from "../../src/games/social-engine/world/crime/shade.ts";
import { LANDING, STORE_AT } from "../../src/games/social-engine/sim/crime/shade.ts";
import { SIZES, audit } from "./phone.mjs";
import { life } from "./road.mjs";
import { misread } from "./worst.mjs";

const SMALL = [[320, 568], [667, 375]],
  DAY = 1440;

export async function wardChecks(browser, base, out) {
  const report = {},
    problems = [];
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
      if (picture) await page.screenshot({ path: join(out, `ward-${picture}.png`) });
    },
    shut = async () => {
      for (let i = 0; i < 4 && (await page.locator("#panel").isVisible()); i++) {
        await page.keyboard.press("Escape");
        await page.waitForTimeout(80);
      }
    },
    /** To another minute, standing somewhere, with nobody in the way. */
    to = async (m, at, more = {}) => {
      await se(() => {
        const w = window.__se.world();
        w.player.career.at = null;
        w.convo = w.fight = w.chase = null;
        if (document.querySelector("#panel .an") && !document.querySelector("#panel").hidden) window.__se.open("mesai");
      });
      await shut();
      await se(([m, at, more]) => {
        const w = window.__se.world(),
          p = w.player;
        w.tick = (m - 300) * 20 - 4;
        delete w.eco.lev;
        w.over = null;
        w.toast = null;
        w.weather = { kind: "clear", from: 0, to: 0 };
        Object.assign(p, { held: null, sleepUntil: 0, seat: null, on: null, kogus: null, hunger: 10, energy: 90, money: 4000, x: at[0], y: at[1] });
        Object.assign(p.rent, { owed: 0, due: m + 90000 });
        window.__sus();
        p.service.st = "yapti";
        p.law.racon = 40;
        Object.assign(p, more);
      }, [m, at, more]);
      // the minute that was set, not one more than whatever is read after it: something may come up in it and hold the clock
      await page.waitForFunction((m) => window.__se.minute() >= m, m, { timeout: 20000 });
    },
    counter = async (svc) => {
      await se((s) => window.__se.open(`svc:${s}`), svc);
      await page.waitForTimeout(120);
      const t = await page.textContent("#panel");
      assert.doesNotMatch(t, /[{}]|undefined|NaN/, svc);
      return t;
    },
    press = async (id) => {
      await page.locator(`#panel [data-svc="${id}"]`).tap();
      await page.waitForTimeout(140);
      return page.textContent("#panel");
    },
    mine = (f) => se(f);

  // ---- the door shuts, and an evening comes ----
  const day = 48;
  await to(day * DAY + 15 * 60, [24.5, 20.5]);
  await se(() => {
    const p = window.__se.world().player;
    p.held = "cezaevi";
    p.sleepUntil = window.__se.minute() + 12 * 1440;
  });
  // (from here on the evenings come by themselves)
  await se(() => window.__se.sakin(false));
  await se(() => window.__se.speed(16));
  await page.waitForFunction(() => window.__se.world().player.career.at?.k === "icerde", null, { timeout: 60000 });
  await page.waitForSelector("#panel .an-yol", { timeout: 8000 });
  await se(() => window.__se.speed(1));
  assert.match(await page.textContent("#panel"), /Koğuş 7 · 1\. gün/);
  await look("the first evening", "ilk");
  await page.locator("#panel .an-yol [data-w^='yol:']").last().tap();
  await page.waitForTimeout(200);
  await look("and what came of it", "", SMALL);
  await page.locator("#panel [data-w='kapat']").tap();
  // to the gate with the time page, answering whatever comes up on the way
  let asked = 1;
  await se(() => window.__se.open("zaman", "gec"));
  assert.match(await page.textContent("#panel"), /Tahliyeye geç/);
  await look("the page of time, from the ward", "zaman");
  await page.locator('#panel [data-t="gec:terhis"]').tap();
  for (let i = 0; i < 500 && (await se(() => window.__se.world().player.held)); i++) {
    if (await page.locator("#panel > .gecis.dur, #panel > .gecis.bitti").count()) {
      await page.waitForTimeout(450);
      const is = page.locator('#panel [data-t^="is:"]');
      if (await is.count()) {
        assert.match(await page.textContent("#panel"), /Koğuş 7/);
        if (asked === 1) await look("an evening on the page of time", "zaman-an", SMALL);
        asked++;
        await is.nth(asked === 2 ? 1 : 0).tap({ timeout: 2000 }).catch(() => {});
      } else await page.locator('#panel [data-t="surdur"]').first().tap({ timeout: 2000 }).catch(() => {});
    }
    await page.waitForTimeout(60);
  }
  assert.equal(await se(() => window.__se.world().player.held), null, "the gate opens");
  assert.ok(asked >= 3, `${asked} evenings in twelve days`);
  report.asked = asked;

  // ---- everything that can come up in there ----
  let met = 0;
  const scene = async (what, days, more = {}, picture = "") => {
    const text = await se(([what, days, more]) => {
      const w = window.__se.world(),
        p = w.player,
        m = window.__se.minute();
      p.career.at = null;
      p.held = "cezaevi";
      p.sleepUntil = m + 20 * 1440;
      p.kogus = { m0: m - days * 1440, days: 30, iyi: 40, aga: 10, kantin: 44, gun: "", next: 1e12, had: ["ilk"], usta: 0, ...more };
      p.career.at = { k: "icerde", id: "", m, what };
      window.__se.open("mesai");
      return document.querySelector("#panel").textContent;
    }, [what, days, more]);
    assert.doesNotMatch(text, /[{}]|undefined|NaN/, what);
    assert.match(text, /Koğuş 7/, what);
    await look(`inside: ${what}`, picture, SMALL);
    met++;
  };
  await to((day + 20) * DAY + 14 * 60, [24.5, 20.5]);
  await se(() => {
    const w = window.__se.world(),
      n = w.npcs.find((q) => q.id === "nuri");
    n.rel.player = 70;
    w.player.met.nuri = { n: 3, day: 0, facts: 0, small: 0, news: 0 };
  });
  await scene("gun", 1, {}, "gun");
  await scene("gun", 20, { gun: "atolye" });
  for (const g of [FIRST, ...WARD]) await scene(g.id, 3 + ((met * 5) % 41), { gun: "kitap" }, { ziyaret: "ziyaret", radyo: "radyo" }[g.id] ?? "");
  await scene("ilk", 0);
  assert.ok(met > WARD.length + 2 && Object.keys(DAILY).length === 5);
  report.met = met;

  // ---- the tin ----
  const noon = (d) => d * DAY + 12 * 60;
  await to(noon(day + 30), [24.5, 20.5], { golge: { kirli: 6400, oran: 0, gecti: [], cep: [-99, 0], boz: [-99, 0], rehin: [], sabri: null, depo: null }, crew: { name: "Lodosçular", kasa: 0, raid: null, how: {}, log: [], f: {}, hands: ["ferhat", "baris"].map((id) => ({ id, sadik: 70, ucret: 120, job: "bos", turf: "carsi", since: 0, usta: 2, out: 0, why: "", borc: 0, goz: 0 })) } });
  await page.waitForFunction(() => /Kutuda/.test(document.querySelector("#bag").textContent), null, { timeout: 5000 });
  assert.match(await counter("suc"), /Bisküvi kutusu/);
  await press("go:kutu");
  await look("the tin", "kutu");
  await press("cep");
  assert.equal(await mine(() => window.__se.world().player.money), 4380);
  await press("ekip");
  assert.equal(await mine(() => window.__se.world().player.crew.kasa), 480);
  await look("the tin, seen to", "", SMALL);
  assert.ok((await page.textContent("#panel")).includes(TIN.title));

  // ---- under the stairs of the arcade ----
  let d = day + 31;
  while ((d + 1) % 7 === 0) d++;
  await to(noon(d), [24.5, 20.5]);
  await se(() => {
    const p = window.__se.world().player;
    p.fin.altin = 12;
    p.family.gold = 2;
    p.licence = { st: 3, at: 0 };
  });
  assert.match(await counter("rehin"), new RegExp(PAWN.title));
  await look("Münir's counter", "rehin");
  await press("ver:altin");
  await press("ver:ceyrek");
  await press("boz");
  await look("two things with him", "rehin-iki");
  await press("uzat:1");
  await press("al:2");
  assert.deepEqual(await mine(() => window.__se.world().player.golge.rehin.map((q) => q.k)), ["altin"]);

  // ---- a green cloth at night ----
  await to((d + 1) * DAY + 22 * 60, [24.5, 20.5]);
  assert.match(await counter("tefeci"), new RegExp(SHARK.title));
  await look("a green cloth", "tefeci");
  await press("al:1800");
  await look("owing", "", SMALL);
  await shut();
  await page.waitForFunction(() => /Faizciye/.test(document.querySelector("#bag").textContent), null, { timeout: 5000 });
  await counter("tefeci");
  await press("hepsi");
  assert.equal(await mine(() => window.__se.world().player.golge.sabri), null);

  // ---- the green door, and a Thursday night ----
  await to(noon(d + 2), STORE_AT);
  assert.match(await counter("sandik"), new RegExp(STORE.title));
  await look("a green door", "", SMALL);
  await press("tut");
  for (const k of ["cay", "cay", "parfum"]) await press(`al:${k}`);
  await look("the shelves", "depo");
  await shut();
  let th = d + 3;
  while ((th + 1) % 7 !== 3) th++; // day 0 is a Tuesday
  await to(th * DAY + 22 * 60 + 58, LANDING);
  await page.waitForFunction(() => !!window.__se.world().player.golge.depo.kiyi, null, { timeout: 20000 });
  await page.waitForFunction(() => window.__se.target()?.id === "yukle", null, { timeout: 8000 });
  await look("a boat that has come in", "rihtim");
  await page.locator("#prompt").tap();
  await page.waitForFunction(() => !!window.__se.world().player.golge.depo.yuk, null, { timeout: 8000 });
  await se(([x, y]) => {
    window.__se.world().chase = null;
    Object.assign(window.__se.world().player, { x, y });
  }, STORE_AT);
  await counter("sandik");
  await press("indir");
  assert.equal(await mine(() => Object.values(window.__se.world().player.golge.depo.mal).reduce((s, v) => s + v, 0)), 2);
  await press("sat");
  await press("toptan");
  await look("sold", "", SMALL);
  await ctx.close();
  return { ...report, looked, problems, errors: errs };
}
