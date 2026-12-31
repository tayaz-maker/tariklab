// The days of the year that are not like the others, met the way a hand meets them: run by bot.mjs and tour.mjs. The square on each of
// them, by day and after dark; every question there is on every one of them, on the smallest phones; what a year is meant for, asked in
// January, kept in the notebook and answered for on the last of December.
import assert from "node:assert/strict";
import { join } from "node:path";
import { dateOf } from "../../src/games/social-engine/core/time.ts";
import { AIMS, DAYS } from "../../src/games/social-engine/world/time/days.ts";
import { SIZES, audit } from "./phone.mjs";
import { life } from "./road.mjs";
import { misread } from "./worst.mjs";

const SMALL = [[320, 568], [667, 375]],
  DAY = 1440,
  /** A minute of a day of the calendar. */
  on = (y, mo, d = 1, tod = 12 * 60) => {
    let day = Math.max(0, Math.round((y - 2017) * 365.25 + (mo - 4) * 30.44) - 20);
    for (let q = dateOf(day * DAY); q.y !== y || q.mo !== mo || q.d !== d; q = dateOf(day * DAY)) day++;
    return day * DAY + tod;
  };

/** The square as it is on each of those days: what it is called, when, and where to stand to see it. */
export const SIGHTS = [
  ["masa-aksam", on(2017, 6, 10, 20 * 60 + 42), 24.5, 17.5], ["masa-gece", on(2017, 6, 10, 22 * 60), 24.5, 17.5], ["senlik", on(2017, 7, 1, 13 * 60 + 5), 24.5, 17], ["senlik-gece", on(2017, 7, 1, 21 * 60 + 30), 24.5, 16.6],
  ["sahne", on(2018, 4, 23, 11 * 60), 24.5, 17.4], ["bayrak", on(2017, 8, 30, 12 * 60), 24.5, 12.4], ["fener-alayi", on(2017, 10, 29, 19 * 60 + 20), 24.5, 13.6], ["agac", on(2017, 12, 28, 20 * 60), 24.5, 16.4], ["agac-gunduz", on(2017, 12, 28, 12 * 60), 24.5, 16.4],
];

export async function dayChecks(browser, base, out) {
  const report = {},
    problems = [];
  let looked = 0;
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true }),
    { page, errs, se } = await life(ctx, base, true),
    look = async (label, picture = "", sizes = SIZES) => {
      await page.waitForTimeout(sizes === SMALL ? 40 : 240);
      for (const [width, height] of sizes) {
        await page.setViewportSize({ width, height });
        await page.waitForTimeout(sizes === SMALL ? 30 : 60);
        looked++;
        for (const b of [...(await se(audit)), ...(await se(misread))]) problems.push(`${label} at ${width}×${height}: ${b}`);
      }
      await page.setViewportSize({ width: 390, height: 844 });
      if (picture) await page.screenshot({ path: join(out, `days-${picture}.png`) });
    },
    shut = async () => {
      for (let i = 0; i < 4 && (await page.locator("#panel").isVisible()); i++) {
        await page.keyboard.press("Escape");
        await page.waitForTimeout(80);
      }
    },
    /** To another day, with the prices of that day and nobody in the way. */
    to = async (m, more = {}) => {
      await se(() => {
        window.__se.world().player.career.at = null;
        if (document.querySelector("#panel .an") && !document.querySelector("#panel").hidden) window.__se.open("mesai");
      });
      await shut();
      await se(([m, more]) => {
        const w = window.__se.world(),
          p = w.player;
        w.tick = (m - 300) * 20 - 10;
        delete w.eco.lev;
        w.convo = w.fight = null;
        w.over = null;
        w.weather = { kind: "clear", from: 0, to: 0 };
        Object.assign(p, { held: null, sleepUntil: 0, hunger: 10, energy: 90, money: 900 });
        Object.assign(p.rent, { owed: 0, due: m + 90000 });
        window.__sus();
        p.career.next = 0;
        p.service.st = "yapti";
        p.bio.born = m - 31 * 525600 - 90 * 1440;
        w.folk = { y: 3000, plan: [], pairs: {}, log: [] };
        Object.assign(p, more);
      }, [m, more]);
      // the minute that was set, not one more than whatever is read after it: something may come up in it and hold the clock
      await page.waitForFunction((m) => window.__se.minute() >= m, m, { timeout: 20000 });
    };

  // ---- the square ----
  for (const [name, m, x, y] of SIGHTS) {
    await to(m - 50, { x, y });
    // the street has fifty minutes to fill, and nothing is asked meanwhile
    await se(() => {
      const w = window.__se.world(),
        ask = ["bilet", "yilbasi", "oruc", "iftar", "sofra", "davul", "fitre", "arife", "kurban", "kapi", "ziyaret", "kus", "cocuk", "kosu", "fener", "yas", "dost", "senlik", "asure", "hidir", "sevgili", "anne"];
      w.player.cal = { y: 0, oruc: 0, ate: 0, tuttu: 0, seker: 0, bilet: 0, f: Object.fromEntries(ask.map((q) => [q, 1e9])) };
      window.__se.speed(16);
    });
    await page.waitForFunction((m) => window.__se.minute() >= m, m, { timeout: 60000 }).catch(() => undefined);
    assert.ok((await se(() => window.__se.minute())) >= m, `${name}: the street stood still ${await se(() => JSON.stringify([window.__se.minute() % 1440, window.__se.world().player.career.at, window.__se.world().player.held, window.__se.world().over]))}`);
    await se(() => window.__se.speed(1));
    await page.waitForTimeout(350);
    await page.screenshot({ path: join(out, `days-${name}.png`) });
  }
  report.sights = SIGHTS.length;

  // ---- every question of the year, on the smallest screens ----
  let asked = 0;
  await to(on(2024, 3, 20, 13 * 60), { x: 24.5, y: 19.5 });
  await se(() => {
    const p = window.__se.world().player;
    Object.assign(p.fin, { bank: 1e6 });
    Object.assign(p.love, { who: "aylin", stage: 4 });
  });
  for (const [id, list] of Object.entries(DAYS)) for (const q of list) {
    const text = await se(([id, vid]) => {
      const w = window.__se.world(),
        p = w.player;
      p.career.at = { k: "takvim", id, m: window.__se.minute(), what: `${vid}:${id === "sevgili" ? "aylin" : ["iftar", "kus", "dost"].includes(id) ? "muzeyyen" : ""}` };
      window.__se.open("mesai");
      return document.querySelector("#panel").textContent;
    }, [id, q.id]);
    assert.ok(text.includes(q.title), `${id}/${q.id}: ${text.slice(0, 80)}`);
    assert.doesNotMatch(text, /[{}]|undefined|NaN/, `${id}/${q.id}`);
    await look(`${id}/${q.id}`, asked === 3 ? "soru" : "", SMALL);
    asked++;
  }
  // one of them answered with a finger, and what it said
  await se(() => {
    const p = window.__se.world().player;
    p.career.at = { k: "takvim", id: "asure", m: window.__se.minute(), what: "h2:" };
    window.__se.open("mesai");
  });
  await page.locator('#panel [data-w="yol:0"]').tap();
  await page.waitForTimeout(160);
  assert.match(await page.textContent("#panel"), /Yirmi dakika karıştırdın/);
  await look("what came of it", "sonuc", SMALL);
  report.asked = asked;

  // ---- what the year is for ---- (the question comes by itself)
  await se(() => window.__se.sakin(false));
  await to(on(2024, 1, 4, 12 * 60 - 4), { yil: { y: 2023, since: on(2023, 1, 2), aims: ["para", "temiz"], from: { para: 1000 }, past: [{ y: 2022, aims: [["dost", true], ["komsu", false]], from: 100, to: 1000 }] } });
  await page.waitForFunction(() => window.__se.world().player.career.at?.id === "hedef", null, { timeout: 20000 });
  await page.waitForTimeout(300);
  if (!(await page.locator("#panel .an").isVisible())) await se(() => window.__se.open("mesai"));
  await look("what is this year for", "hedef");
  await se(() => window.__se.sakin(true));
  await page.locator("#panel [data-w^='yol:']").first().tap();
  await page.waitForTimeout(200);
  await look("and what else", "", SMALL);
  await page.locator("#panel [data-w^='yol:']").nth(1).tap();
  await page.waitForTimeout(200);
  const year = await se(() => structuredClone(window.__se.world().player.yil));
  assert.equal(year.y, 2024);
  assert.equal(year.aims.length, 2, JSON.stringify(year.aims));
  await shut();
  await se(() => window.__se.open("book", "goals"));
  await page.waitForTimeout(150);
  const book = await page.textContent("#panel");
  for (const q of year.aims) assert.ok(book.includes(AIMS[q].name), `${q} is not in the notebook`);
  assert.match(book, /Bu yıl/);
  await look("the notebook", "defter");
  await to(on(2024, 12, 31, 10 * 60 - 4));
  await se(() => window.__se.sakin(false)); // and so does the last one of the year
  await page.waitForFunction(() => window.__se.world().player.career.at?.id === "hesap", null, { timeout: 20000 });
  await page.waitForTimeout(300);
  if (!(await page.locator("#panel .an").isVisible())) await se(() => window.__se.open("mesai"));
  await look("the year is over", "hesap");
  await page.locator('#panel [data-w="yol:0"]').tap();
  await page.waitForTimeout(150);
  assert.equal(await se(() => window.__se.world().player.yil.past.map((q) => q.y).join()), "2022,2023,2024", "a year goes into the book, whether anybody sat over it or not");
  await ctx.close();
  return { ...report, looked, problems, errors: errs };
}
