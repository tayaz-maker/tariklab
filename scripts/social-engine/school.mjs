// The classroom and the barracks, used the way a hand uses them: run by bot.mjs and tour.mjs. A course is enrolled in on the
// telephone, its first lesson walked to and sat through, its examination answered with a finger; the schools' page is
// measured at every size, empty and with everything on its wall. Then the year away: the letter, the quay, every one of the
// things that can come up there on the smallest screens, the days let go by and the way back.
import assert from "node:assert/strict";
import { join } from "node:path";
import { SCHOOLS } from "../../src/games/social-engine/world/work/schools.ts";
import { BARRACKS, PAID } from "../../src/games/social-engine/world/work/barracks.ts";
import { SIZES, audit } from "./phone.mjs";
import { life } from "./road.mjs";
import { misread } from "./worst.mjs";

const SMALL = [[320, 568], [667, 375]];
/** A stop that comes up under a finger is not answered by it (ui/app.ts: timeButton). */
const REST = 320;

export async function schoolChecks(browser, base, out) {
  const report = {},
    ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true }),
    { page, errs, se } = await life(ctx, base, true),
    problems = [];
  let looked = 0;
  const look = async (label, picture = "", sizes = SIZES) => {
      await page.waitForTimeout(sizes === SMALL ? 40 : 260);
      for (const [width, height] of sizes) {
        await page.setViewportSize({ width, height });
        await page.waitForTimeout(sizes === SMALL ? 30 : 60);
        looked++;
        for (const b of [...(await se(audit)), ...(await se(misread))]) problems.push(`${label} at ${width}×${height}: ${b}`);
      }
      await page.setViewportSize({ width: 390, height: 844 });
      if (picture) await page.screenshot({ path: join(out, `school-${picture}.png`) });
    },
    /** Whoever has just spoken to the player is seen off, and the street stands still for what follows. */
    alone = async () => {
      for (let i = 0; i < 8 && (await page.locator("#talk").isVisible()); i++) {
        await page.locator("#talk-opts button").last().tap({ timeout: 2000 }).catch(() => {});
        await page.waitForTimeout(150);
      }
    },
    shut = async () => {
      for (let i = 0; i < 4 && (await page.locator("#panel").isVisible()); i++) {
        await page.keyboard.press("Escape");
        await page.waitForTimeout(80);
      }
    },
    okul = async () => {
      await alone();
      await se(() => window.__se.phone("okul"));
      await page.waitForTimeout(80);
    },
    /** To a minute that lies ahead, at a spot, fed and rested, with nobody in the way; what is on the page says nothing yet. */
    until = (to, x, y) => se(([to, x, y]) => {
      const w = window.__se.world(),
        p = w.player;
      for (let i = 0; i < 400 && window.__se.minute() < to; i++) {
        w.convo = null;
        w.fight = null;
        p.law.charges = [];
        p.career.at = null;
        p.held = null;
        const left = to - window.__se.minute();
        window.__se.skipTo((window.__se.minute() + Math.min(600, left)) % 1440);
      }
      w.convo = null;
      w.fight = null;
      Object.assign(p, { held: null, seat: null, sleepUntil: 0, hunger: 5, energy: 100, x, y });
    }, [to, x, y]),
    pupil = () => se(() => structuredClone(window.__se.world().player.school)),
    service = () => se(() => structuredClone(window.__se.world().player.service)),
    held = () => se(() => window.__se.world().player.held),
    /** Up to a door, and through it. */
    enter = async (says, inside, label) => {
      for (let i = 0; i < 60; i++) {
        await alone();
        if (await inside()) return;
        if (says.test((await page.textContent("#prompt")) ?? "")) await page.tap("#prompt", { timeout: 1000 }).catch(() => {});
        await page.waitForTimeout(150);
      }
      await page.screenshot({ path: join(out, "school-stuck.png") });
      assert.fail(`${label}: ${await se(() => JSON.stringify([window.__se.minute() % 1440, window.__se.world().player.x, window.__se.world().player.y, window.__se.world().player.held, window.__se.world().player.school.at, document.querySelector("#prompt").textContent, document.querySelector("#toast").textContent]))}`);
    },
    card = () => page.locator("#panel .an").count();

  // ---- the schools there are, and one of them ----
  await se(() => Object.assign(window.__se.world().player.fin, { bank: 5000 }));
  await okul();
  await look("the schools", "okullar");
  // the university on the hill has one card of its own with eight departments on it, for whoever has a school-leaving certificate
  const boun = await page.locator('#panel [data-ph^="okul:bgz."]').count(), level = await se(() => window.__se.world().player.school.level);
  assert.equal(boun, level === 1 || level === 2 ? 8 : 0, "eight departments, or none");
  assert.equal((await page.locator('#panel [data-ph^="okul:"]').count()) - boun, SCHOOLS.length, "every school has a card");
  const s = SCHOOLS.find((q) => q.id === "muhasebe");
  await page.locator('#panel [data-ph="okul:muhasebe"]').tap();
  await page.waitForTimeout(150);
  let q = await pupil();
  assert.equal(q.at?.id, "muhasebe", "enrolled with one press");
  await look("a school of one's own", "kayit");
  await se(() => window.__se.phone("ajanda"));
  assert.match(await page.textContent("#panel"), new RegExp(s.name.split(" ")[0]), "it stands in the agenda");
  await shut();
  await se(() => window.__se.open("zaman", "gec"));
  assert.match(await page.textContent("#panel"), /ders/, "and in the day as it is planned");
  await look("a day with a lesson in it", "gun");
  await shut();

  // ---- the first lesson, walked to and sat through ----
  const first = await se(([days, from]) => {
    const m = window.__se.minute();
    for (let d = Math.floor(m / 1440) + 1; ; d++) if (days & (1 << ((d + 1) % 7))) return d * 1440 + from;
  }, [s.days, s.from]);
  await until(first - 8, s.x, s.y);
  await enter(/Derse gir/, async () => (await held()) === "ders", "the lesson does not begin");
  await page.screenshot({ path: join(out, "school-ders.png") });
  for (let i = 0; i < 160 && (await held()) === "ders"; i++) await page.waitForTimeout(150);
  assert.equal(await held(), null, "out when it is over");
  q = await pupil();
  assert.ok(q.at.steps > 0, "something was learnt");
  report.lesson = q.at.steps;

  // ---- the examination ----
  await se(() => (window.__se.world().player.school.at.steps = 30));
  await until(q.at.exam - 10, s.x, s.y);
  await enter(/Sınava gir/, async () => (await card()) > 0, "the examination does not begin");
  const then = await se(() => window.__se.minute());
  await look("the examination", "sinav");
  assert.equal(await se(() => window.__se.minute()), then, "time stands still while one thinks of an answer");
  for (let i = 0; i < 9 && (await card()); i++) {
    if (await page.locator('#panel [data-w="kapat"]').count()) {
      await look("what came of the examination", "sinav-sonuc");
      await page.locator('#panel [data-w="kapat"]').tap();
    } else await page.locator("#panel .an [data-w]").first().tap();
    await page.waitForTimeout(160);
  }
  q = await pupil();
  report.exam = q.docs.includes("ticaret") ? "passed" : q.at?.again ? "again" : "failed";
  assert.ok(q.docs.includes("ticaret") || q.at?.again, `whoever is ready passes, or may sit it once more: ${JSON.stringify(q)}`);

  // ---- everything the page can show at once: five years in, frozen, a wall full of paper ----
  await se(() => {
    const p = window.__se.world().player,
      m = window.__se.minute();
    Object.assign(p.school, { level: 2, docs: ["lise", "teknik", "saglik", "ticaret", "usta", "kamu"] });
    p.school.at = { id: "uni", term: 6, since: m - 1440 * 40, steps: 19, exam: m + 1440 * 80 + 37, again: 1, paid: 0, frozen: m - 1440 * 30, day: 0, read: -1, marks: [100, 61, 88, 74, 92], burs: false, pals: window.__se.world().npcs.slice(0, 2).map((n) => n.id) };
    p.career.job = { post: "kamu", rung: 1, m: m - 1440 * 100, up: m - 1440 * 9, trial: 0, note: 80, off: false, pay: 3000, day: 1e9, in: 0, miss: 0, worked: 3, since: 0, leave: 0, away: 0, mate: 0 };
    Object.assign(p.bio, { sex: "e", age: 23 });
    Object.assign(p.service, { st: "cagri", due: m + 1440 * 20, put: 0 });
  });
  await okul();
  await look("the school's page, full", "dolu");
  await page.locator('#panel [data-ph="okulsil:sor"]').tap();
  assert.ok((await pupil()).at, "one press does not strike anybody off");
  await page.locator('#panel [data-ph="okulsil:evet"]').tap();
  assert.equal((await pupil()).at, null, "two do");

  // ---- called up: the day to leave is asked for, and the quay is gone to ----
  await se(() => (window.__se.world().player.career.job = null));
  await okul();
  await page.locator('#panel [data-ph="sube:sevk"]').tap();
  let a = await service();
  assert.equal(a.st, "sevk", "a day to leave is set");
  await look("a day to leave", "sevk");
  await shut();
  await until(a.due - 20, 25.5, 28.5);
  await enter(/Askere git/, async () => (await card()) > 0, "nobody is seen off");
  await look("being seen off", "iskele", SMALL);
  await page.locator('#panel [data-w="yol:bosalt"], #panel [data-w="yol:birak"]').first().tap();
  await page.waitForTimeout(200);
  if (await page.locator('#panel [data-w="kapat"]').count()) await page.locator('#panel [data-w="kapat"]').tap();
  a = await service();
  assert.equal(a.st, "gorevde", "gone");
  assert.equal(await held(), "asker");

  // everything that comes up there, on the smallest screens
  let moments = 0;
  for (const what of [...BARRACKS.map((b) => b.id), ...PAID.map((b) => b.id), "kontrol"]) {
    await se((what) => {
      const w = window.__se.world();
      w.player.career.at = { k: "asker", id: "", what, m: window.__se.minute() };
      window.__se.open("mesai");
    }, what);
    assert.ok(await card(), what);
    moments++;
    await look(`in the army: ${what}`, what === BARRACKS[0].id ? "kisla" : "", SMALL);
  }
  await se(() => {
    window.__se.world().player.career.at = null;
    window.__se.open("zaman", "gec");
  });
  report.moments = moments;

  // ---- the year is let go by; whatever comes up is answered with the first button ----
  await look("the page of time, from the barracks", "terhise");
  const t0 = Date.now();
  let asked = 0;
  await page.locator('#panel [data-t="gec:terhis"]').tap();
  for (let i = 0; i < 900 && (await service()).st === "gorevde"; i++) {
    if (await page.locator("#panel > .gecis.dur, #panel > .gecis.bitti").count()) {
      await page.waitForTimeout(REST);
      const b = (await page.locator('#panel [data-t^="is:"]').count()) ? page.locator('#panel [data-t^="is:"]').first() : page.locator('#panel [data-t="surdur"]').first();
      if (await b.count()) {
        asked++;
        await b.tap({ timeout: 2000 }).catch(() => {});
      }
    }
    await page.waitForTimeout(60);
  }
  a = await service();
  if (a.st !== "yapti") await page.screenshot({ path: join(out, "school-stuck.png") });
  assert.equal(a.st, "yapti", `back home: ${JSON.stringify(a)} ${(await page.textContent("#panel")).slice(0, 200)}`);
  await page.waitForTimeout(400);
  await look("the way back", "terhis");
  report.year = `${((Date.now() - t0) / 1000).toFixed(0)} s, ${asked} presses`;
  assert.notEqual(await held(), "asker", "out of uniform");

  // ---- a life from before there was any of this is asked once ----
  await shut();
  await se(() => {
    delete window.__se.world().player.bio.sex;
    window.__se.open("kimlik");
  });
  await look("the question asked once", "kimlik");
  await page.locator('#panel [data-sex="k"]').tap();
  assert.equal(await se(() => window.__se.world().player.bio.sex), "k");
  assert.equal((await service()).st, "muaf", "and that is settled");

  Object.assign(report, { looked, problems: [...new Set(problems)], errors: errs });
  assert.deepEqual(report.problems, []);
  assert.deepEqual(errs, []);
  await ctx.close();
  return report;
}
