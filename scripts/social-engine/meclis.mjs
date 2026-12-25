// A free Saturday, a first Thursday and a man with a folder, with a finger: run by bot.mjs and tour.mjs. The page where one puts one's name down; every
// Saturday of every work; everything the council has to settle, and the street with it built, either way; and the pavement from its folder to its first
// stone. What is said is read by tests/meclis.test.ts.
import assert from "node:assert/strict";
import { join } from "node:path";
import { EMEKLER, IHALE, KARARLAR, SOHBET } from "../../src/games/social-engine/world/meclis.ts";
import { SIZES, audit } from "./phone.mjs";
import { life } from "./road.mjs";
import { misread } from "./worst.mjs";

const SMALL = [[320, 568], [667, 375]],
  DAY = 1440;

export async function meclisChecks(browser, base, out) {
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
      if (picture) await page.screenshot({ path: join(out, `meclis-${picture}.png`) });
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
    put = async (m, at, yapi = undefined) => {
      await shut();
      await se(([m, at, yapi]) => {
        const w = window.__se.world(),
          p = w.player;
        w.tick = (m - 300) * 20 - 4;
        w.toast = w.convo = w.fight = w.chase = w.over = null;
        w.weather = { kind: "clear", from: 0, to: 0 };
        for (const n of w.npcs) Object.assign(n, { hidden: n.home, path: [], pi: 0, goal: null, tram: null, act: { type: "rest", until: m + 200, data: undefined, spot: undefined } });
        Object.assign(p, { held: null, sleepUntil: 0, seat: null, on: null, hunger: 10, energy: 90, money: 400, x: at[0], y: at[1] });
        p.rent.due = p.phone.plan = p.career.next = 1e12;
        if (p.family) p.family.next = 1e12;
        if (p.nizam) p.nizam.adam.next = p.nizam.rica.next = 1e12;
        if (p.un) p.un.next = 1e12;
        p.service.st = "yapti";
        p.done.adim = 1;
        if (yapi) w.yapi = yapi;
      }, [m, at, yapi]);
      const had = await se(() => window.__se.minute());
      await page.waitForFunction((m) => window.__se.minute() > m, had, { timeout: 20000 });
    },
    scene = async (id, what, picture = "") => {
      const text = await se(([id, what]) => {
        const w = window.__se.world(),
          q = (w.player.mah ??= { okus: {}, kedi: null, kulup: {}, kur: null, secim: null, muhur: null, rozet: {}, parca: {}, harita: 0, kiyi: -99, parti: null, tarz: null, hal: {}, next: 0, f: {} });
        q.emek ??= {};
        q.ihale ??= { st: 9, m: 0, next: 0 };
        w.player.career.at = { k: "mah", id, m: window.__se.minute(), what, step: 0, score: 1 };
        window.__se.open("mesai");
        return document.querySelector("#panel").textContent;
      }, [id, what]);
      assert.doesNotMatch(text, /[{}]|undefined|NaN/, `${id} ${what}: ${text.slice(0, 200)}`);
      assert.ok(text.length > 60, `${id} ${what}`);
      await look(`${id} ${what}`, picture, SMALL);
      met++;
    };

  // ---- the page, and a name on a list ----
  await put(60 * DAY + 12 * 60, [24.5, 20.5]);
  await se(() => window.__se.open("svc:emek"));
  await page.waitForTimeout(150);
  await look("where to put one's name", "sayfa");
  await page.locator('#panel [data-svc="yazil:kiyi"]').tap();
  await page.waitForTimeout(150);
  await page.locator('#panel [data-svc="meclis:1"]').tap();
  await page.waitForTimeout(150);
  assert.ok(await se(() => !!window.__se.world().player.mah.emek.kiyi && window.__se.world().player.mah.f.meclis === 1));
  await shut();

  // ---- a Saturday on the shore, from the kerb to the end of it ----
  let sat = 61;
  while ((sat + 1) % 7 !== 5) sat++;
  await put(sat * DAY + 8 * 60 + 50, [30.5, 25.5]);
  await page.waitForTimeout(250);
  assert.match(await se(() => window.__se.target()?.label ?? ""), /Kolları sıva/);
  await page.tap("#prompt");
  await page.waitForFunction(() => window.__se.world().player.career.at?.k === "mah" && !document.querySelector("#panel").hidden, null, { timeout: 20000 });
  await page.locator("#panel [data-w^='yol:']").last().tap();
  await page.waitForTimeout(1200);
  await page.locator("#panel [data-w='kapat']").tap();
  await page.waitForFunction(() => window.__se.world().player.held === "kulup", null, { timeout: 20000 });
  await page.waitForFunction(() => !window.__se.world().player.held, null, { timeout: 60000 });
  assert.equal(await se(() => window.__se.world().player.mah.emek.kiyi.n), 1);

  // ---- everything that is asked ----
  for (const e of EMEKLER) for (const [i, t] of e.sahne.entries()) await scene(`emek:${e.id}`, t.id, i ? "" : e.id);
  for (const k of KARARLAR) await scene("meclis:", k.id, k.id === "lamba" ? "salon" : "");
  for (const t of SOHBET) await scene("meclis:", t.id);
  for (const t of Object.values(IHALE)) await scene(`ihale:${t.id}`, t.id, `ihale-${t.id}`);
  await shut();
  await se(() => (window.__se.world().yapi = { lamba: [1, 0], kasis: [0, 900], mama: [0, 0], resim: [0, 0], bostan: [1, 0], bekci: [0, 0] }));
  await se(() => window.__se.open("svc:emek"));
  await page.waitForTimeout(150);
  await look("what has been settled", "kararlar");
  await shut();

  // ---- the street with it in, either way ----
  const YER = { lamba: [15, 10.4], kasis: [84.4, 10.4], mama: [60.6, 21.6], resim: [94.5, 18.4], bostan: [83.2, 18.4], bekci: [36, 15.6], kaldirim: [30.6, 14.8] };
  for (const side of [0, 1]) for (const [id, at] of Object.entries(YER)) {
    await put(70 * DAY + 12 * 60, at, { [id]: id === "kaldirim" ? [1, 0, ...(side ? [1] : [])] : [side, 0] });
    await page.waitForTimeout(350);
    await page.screenshot({ path: join(out, `meclis-${id}-${side}.png`) });
  }
  // a bottle, and a tomato
  await put(75 * DAY + 12 * 60, [59.4, 23.1], { mama: [0, 0], bostan: [0, 0] });
  await page.waitForTimeout(250);
  assert.match(await page.textContent("#prompt"), /Şişe at/);
  await page.tap("#prompt");
  assert.equal(await se(() => window.__se.world().player.inv.mama), 2);
  await put(76 * DAY + 12 * 60, [82.3, 17.7]);
  await page.waitForTimeout(250);
  assert.match(await page.textContent("#prompt"), /Topla/);
  await page.tap("#prompt");
  assert.ok((await se(() => window.__se.world().player.inv.erzak)) >= 2);
  await ctx.close();
  return { met, looked, problems, errors: errs };
}
