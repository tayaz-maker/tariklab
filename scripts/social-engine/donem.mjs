// What the years bring by themselves, with a finger: run by bot.mjs and tour.mjs. Every day of the calendar and everything that comes up while the letters
// hang on the doors, as it asks; the street under the hail, the street with nobody in it, the street without a light; a counter with a paper on the glass;
// a bag that is filled one thing at a time, a policy for the walls, a needle. The words are read by tests/donem.test.ts.
import assert from "node:assert/strict";
import { join } from "node:path";
import { CANTA, EVDE, GUNLER, GUNUN } from "../../src/games/social-engine/world/time/donem.ts";
import { SIZES, audit } from "./phone.mjs";
import { life } from "./road.mjs";
import { misread } from "./worst.mjs";

const SMALL = [[320, 568], [667, 375]],
  DAY = 1440,
  no = (iso) => Math.round((Date.parse(`${iso}T00:00:00Z`) - Date.UTC(2017, 3, 18)) / 86400000),
  /** Where one stands for it: under a roof, or on the street in front of it. */
  IN = [10.5, 5.5],
  OUT = [30.5, 18.5];

export async function donemChecks(browser, base, out) {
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
      if (picture) await page.screenshot({ path: join(out, `donem-${picture}.png`) });
    },
    shut = async () => {
      for (let i = 0; i < 4 && (await page.locator("#panel").isVisible()); i++) {
        await page.keyboard.press("Escape");
        await page.waitForTimeout(80);
      }
    },
    /** To another minute, standing somewhere, with nobody and nothing in the way. */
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
          p = w.player,
          d = Math.floor(m / 1440);
        w.tick = (m - 300) * 20 - 4;
        delete w.eco.lev;
        w.over = w.toast = w.chase = w.olay = null;
        w.weather = { kind: "clear", from: 0, to: 0 };
        for (const n of w.npcs) Object.assign(n, { hidden: n.home, path: [], pi: 0, goal: null, tram: null });
        Object.assign(p, { held: null, sleepUntil: 0, seat: null, on: null, hunger: 30, energy: 95, money: 900, cold: 0, x: at[0], y: at[1], cars: [] });
        p.fin.bank = 4000;
        Object.assign(p.stats, { saglik: 90, moral: 60, guc: 50 });
        Object.assign(p.rent, { owed: 0, due: m + 90000 });
        p.law.heat = 0;
        p.body.alkol = 0;
        window.__sus();
        if (p.bills) Object.assign(p.bills, { due: [], cut: {} });
        p.service.st = "yapti";
        p.done.adim = 1;
        p.done.restDay = d;
        p.closet.kir = 0;
        p.phone.gig = null;
        p.donem = { gor: {}, canta: [], dask: 0, asi: 0, asiM: 0, cov: null, f: { sus: 1 } };
        Object.assign(p, structuredClone(more));
      }, [m, at, more]);
      await page.waitForFunction((m) => window.__se.minute() >= m, m, { timeout: 20000 });
    },
    scene = async (id, picture = "", sizes = SMALL) => {
      const text = await se((id) => {
        const p = window.__se.world().player;
        p.career.at = { k: "dis", id: `donem:${id}`, m: window.__se.minute(), what: "donem", step: 0, score: 1 };
        window.__se.open("mesai");
        return document.querySelector("#panel").textContent;
      }, id);
      assert.doesNotMatch(text, /[{}]|undefined|NaN/, `${id}: ${text.slice(0, 200)}`);
      assert.ok(text.length > 60, id);
      assert.ok(await page.locator("#panel .an-sahne").count(), `${id}: it has a picture`);
      await look(id, picture, sizes);
      met++;
    },
    page_ = async (id) => {
      await se((a) => window.__se.open(`svc:${a}`), id);
      await page.waitForTimeout(140);
      const t = await page.textContent("#panel");
      assert.doesNotMatch(t, /[{}]|undefined|NaN/, id);
      return t;
    },
    press = async (id) => {
      await page.locator(`#panel [data-svc="${id}"]`).first().tap();
      await page.waitForTimeout(130);
    },
    car = { cars: [{ id: 1, k: "araba", x: 33, y: 12, a: 0, v: 0, fuel: 20, cond: 80, col: 2, how: "own", tax: 1e12 }] };

  // ---- the days of the calendar, each at its hour ----
  for (const s of GUNUN) {
    const [iso, tod] = GUNLER[s.id] ?? (s.id === "meydan" ? ["2019-09-26", 900] : ["2019-09-29", 660]);
    await to(no(iso) * DAY + tod, s.need === "ic" ? IN : OUT, s.need === "araba" ? car : {});
    await scene(s.id, `${s.id}${s.need ? `-${s.need}` : ""}`);
  }
  // ---- and what comes up while the letters hang there, or in any year ----
  for (const s of EVDE) {
    await to((["elektrik", "su", "hafif"].includes(s.id) ? no("2018-10-10") : no("2020-04-21")) * DAY + (s.id === "elektrik" ? 1200 : 660), IN);
    await scene(s.id, s.id);
  }

  // ---- the street itself: ice, nobody, no light ----
  await to(no("2017-07-27") * DAY + 17 * 60 + 52, OUT, car);
  await se((d) => {
    window.__se.world().weather = { kind: "rain", from: d * 1440 + 1050, to: d * 1440 + 1100 };
  }, no("2017-07-27"));
  await page.waitForTimeout(700);
  await look("hail", "dolu-sokak", [[390, 844], [844, 390], [1280, 800]]);
  await to(no("2020-10-20") * DAY + 13 * 60, [24.5, 18.5]);
  await se(() => {
    const w = window.__se.world();
    w.npcs.slice(0, 7).forEach((n, i) => Object.assign(n, { hidden: null, x: 20.5 + i * 1.4, y: 17.5 + (i % 3), act: { type: "idle", until: window.__se.minute() + 40 }, path: [], pi: 0 }));
  });
  await page.waitForTimeout(500);
  await look("faces with half of them covered", "maske", [[390, 844], [844, 390], [1280, 800]]);
  await to(no("2018-10-10") * DAY + 21 * 60, [22.5, 12.5]);
  await se(() => {
    window.__se.world().player.donem.f.karanlik = window.__se.minute() + 90;
  });
  await page.waitForTimeout(500);
  await look("a street without a light", "karanlik", [[390, 844], [844, 390], [1280, 800]]);

  // ---- the corner says when nobody may be out of doors: before it begins, on a long weekend, and at the hour for bread ----
  for (const [iso, tod, says, picture] of [["2020-12-11", 20 * 60 + 30, /Yasak başlıyor: 21:00/, "yasak-yakin"], ["2020-12-11", 21 * 60 + 10, /Sokak yasak · bitişi Pazartesi 05:00/, "yasak"], ["2020-12-12", 12 * 60, /Sokak yasak · ekmek saati/, "ekmek"], ["2020-12-14", 12 * 60, null, ""]]) {
    await to(no(iso) * DAY + tod, OUT, { fish: 3, inv: { erzak: 2 } });
    await page.waitForTimeout(250);
    const said = await page.textContent("#bag");
    if (says) assert.match(said, says, iso);
    else assert.doesNotMatch(said, /asak/, iso);
    await look(`the corner, ${iso} ${tod}`, picture, picture ? SIZES : SMALL);
  }

  // ---- a paper on the glass ----
  for (const id of ["kahve", "hamam", "salon", "jeton", "halisaha", "program", "acente"]) {
    await to(no("2020-04-20") * DAY + 15 * 60, OUT);
    assert.match(await page_(id), /özledik|Kapı kilitli|ışık yanıyor/i, id);
    await look(`${id}, shut`, id === "kahve" ? "kapali" : "", SMALL);
  }

  // ---- a bag, a policy, a needle ----
  await to(no("2018-05-08") * DAY + 11 * 60, [69.5, 10.2]);
  await page.waitForFunction(() => window.__se.target()?.id === "nalbur", null, { timeout: 9000 });
  await page.locator("#prompt").tap();
  await page.waitForFunction(() => /Hasan Abi/.test(document.querySelector("#panel").textContent), null, { timeout: 8000 });
  await look("the ironmonger's shelf", "nalbur");
  for (const q of CANTA) await press(`canta:${q.id}`);
  assert.equal(await se(() => window.__se.world().player.donem.canta.length), CANTA.length);
  await look("the bag is full", "nalbur-tam", SMALL);
  await to(no("2018-05-08") * DAY + 11 * 60, [71, 11], { props: [{ id: "sq", kind: "daire", label: "Bir daire", base: 1, paid: 1, let: false }] });
  assert.match(await page_("banka"), /deprem sigortası/i);
  await look("the bank, for one's walls", "dask", SMALL);
  await press("dask");
  assert.ok(await se(() => window.__se.world().player.donem.dask > window.__se.minute()));
  await to(no("2021-06-22") * DAY + 11 * 60, [8.5, 10]);
  await se(() => {
    window.__se.world().player.donem.f.sira = 1;
  });
  assert.match(await page_("saglik"), /Birinci doz/);
  await look("whose turn it is", "asi", SMALL);
  await press("asi");
  assert.equal(await se(() => window.__se.world().player.donem.asi), 1);
  await shut();
  assert.equal(met, GUNUN.length + EVDE.length);
  await ctx.close();
  assert.deepEqual([...new Set(problems)].slice(0, 12), [], "what stood wrong");
  assert.deepEqual(errs, []);
  return { met, looked, problems, errors: errs };
}
