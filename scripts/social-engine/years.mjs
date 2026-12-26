// The body, and a year at a time, met the way a hand meets them: run by bot.mjs and tour.mjs. The door of Köşe Han and its three
// floors, with whoever sits down there gone for as long as it takes; everything the years have to say, laid out on the smallest
// screens; the page on one's own body; a head that turns grey; and "Seneye geç": why not, the month that is lived, the eleven that
// are told, what is asked on the way, a finger on "Dur" in the middle of them, and the story of the year.
import assert from "node:assert/strict";
import { join } from "node:path";
import { CHAIR, ILLS, KEPT, LOST, TALKS, TOOTH, WILL, YEARS } from "../../src/games/social-engine/world/body/clinic.ts";
import { SIZES, audit } from "./phone.mjs";
import { life } from "./road.mjs";
import { misread } from "./worst.mjs";

const SMALL = [[320, 568], [667, 375]];
/** A card that comes up under a finger is not answered by it (ui/app.ts: timeButton). */
const REST = 320;

export async function yearChecks(browser, base, out) {
  const report = {},
    problems = [];
  let looked = 0;
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
  await ctx.clock.install();
  const { page, errs, se } = await life(ctx, base, true),
    look = async (label, picture = "", sizes = SIZES) => {
      await page.waitForTimeout(sizes === SMALL ? 40 : 240);
      for (const [width, height] of sizes) {
        await page.setViewportSize({ width, height });
        await page.waitForTimeout(sizes === SMALL ? 30 : 60);
        looked++;
        for (const b of [...(await se(audit)), ...(await se(misread))]) problems.push(`${label} at ${width}×${height}: ${b}`);
      }
      await page.setViewportSize({ width: 390, height: 844 });
      if (picture) await page.screenshot({ path: join(out, `years-${picture}.png`) });
    },
    shut = async () => {
      for (let i = 0; i < 8 && (await page.locator("#talk").isVisible()); i++) {
        await page.locator("#talk-opts button").last().tap({ timeout: 2000 }).catch(() => {});
        await page.waitForTimeout(150);
      }
      for (let i = 0; i < 4 && (await page.locator("#panel").isVisible()); i++) {
        await page.keyboard.press("Escape");
        await page.waitForTimeout(80);
      }
    },
    /** To a minute, with nothing in hand and nobody waiting. */
    until = (to, at) => se(([to, at]) => {
      const w = window.__se.world(),
        p = w.player;
      for (let i = 0; i < 900 && window.__se.minute() < to; i++) {
        w.convo = null;
        w.fight = null;
        p.law.charges = [];
        p.career.at = null;
        p.held = null;
        window.__se.skipTo((window.__se.minute() + Math.min(600, to - window.__se.minute())) % 1440);
      }
      w.convo = null;
      w.fight = null;
      p.career.at = null;
      Object.assign(p, { held: null, seat: null, sleepUntil: 0, hunger: 5, energy: 100, ...(at ? { x: at[0], y: at[1] } : {}) });
      p.done.restDay = Math.floor(window.__se.minute() / 1440);
    }, [to, at]),
    me = () => se(() => structuredClone(window.__se.world().player)),
    minute = () => se(() => window.__se.minute()),
    /** A weekday at an hour, from now on. */
    weekday = async (hour) => {
      let d = Math.floor((await minute()) / 1440) + 1;
      while ((d + 1) % 7 > 4) d++; // day 0 was a Tuesday
      return d * 1440 + hour * 60;
    };

  // ---- a body of fifty-two, and the door of Köşe Han ----
  await se(() => {
    const p = window.__se.world().player;
    Object.assign(p.done, { zaman: 1 });
    p.phone.plan = 1e9;
    p.opening = undefined;
    p.fin.bank = 60000;
    p.family.next = 1e9;
    p.bio.age = 52;
  });
  await until(await weekday(10));
  await se(() => {
    const p = window.__se.world().player,
      m = window.__se.minute();
    Object.assign(p.care, {
      ills: [{ k: "tansiyon", st: 1.4, known: true, pill: true, since: 0, seen: m - 95 * 1440 }, { k: "bel", st: 0.8, known: true, pill: false, since: 0, seen: m - 20 * 1440 }, { k: "seker", st: 0.6, known: false, pill: false, since: 0, seen: 0 }],
      teeth: 40, talk: null, next: 1e9, check: 0, f: {},
    });
    Object.assign(p, { x: 8.5, y: 10.1 });
  });
  const door = async () => {
      for (let i = 0; i < 30 && !(await page.locator("#panel .svc").count()); i++) {
        await se(() => {
          const w = window.__se.world();
          w.convo = null;
          Object.assign(w.player, { x: 8.5, y: 10.1, hunger: 5 });
        });
        await page.waitForTimeout(150);
        if ((await se(() => window.__se.target()?.id)) === "saglik") await page.tap("#prompt", { timeout: 1000 }).catch(() => {});
        await page.waitForTimeout(100);
      }
      assert.match((await page.textContent("#panel")) ?? "", /Dr\. Sibel/, `the door is not found: ${await page.textContent("#prompt")}`);
    },
    ask = async (id) => {
      const b = page.locator(`#panel [data-svc="${id}"]`).first();
      assert.ok(await b.isEnabled(), `${id}: ${await b.textContent()}`);
      await b.scrollIntoViewIfNeeded();
      await b.tap();
      await page.waitForTimeout(120);
    },
    /** Sat there for as long as it takes, and out again with what was said. */
    outAgain = async (id, says) => {
      // The counter has stopped the game. Take control of the browser clock here: forty minutes at 90×
      // can otherwise finish between two reads, and the cleared deadline would send us past midnight.
      await page.clock.pauseAt(await se(() => Date.now() + 60000));
      const start = await minute();
      await ask(id);
      await page.clock.runFor(160);
      const { held, sleepUntil: due } = await me();
      assert.equal(held, "hekim", "it takes its time");
      assert.equal(due, start + 40);
      await page.waitForFunction(() => /Köşe Han/.test(document.querySelector("#hud").textContent + document.querySelector("#need").textContent + document.body.textContent));
      await se((m) => window.__se.skipTo((m - 1) % 1440), due);
      assert.equal((await me()).held, "hekim");
      // The last frame is slow enough to run twelve minutes. Only one belongs to the visit.
      await page.clock.fastForward(250);
      assert.equal(await minute(), due, "fast time ends on leaving the doctor");
      await se((m) => window.__se.skipTo((m + 1) % 1440), due);
      await page.waitForFunction(() => !window.__se.world().player.held, null, { timeout: 20000 });
      assert.equal(await minute(), start + 41);
      const said = await se(() => window.__se.world().toast?.text ?? "");
      assert.match(said, says);
      await page.clock.resume();
      await shut();
    };
  await door();
  await look("Köşe Han", "han");
  await page.evaluate(() => (document.querySelector("#panel .sheet").scrollTop = 1e6));
  await look("Köşe Han, the upper floors", "han-ust");
  await page.evaluate(() => (document.querySelector("#panel .sheet").scrollTop = 0));
  await outAgain("muayene", /ayda ₺32 ilaç/); // sugar has a name now
  assert.equal((await me()).care.ills.find((q) => q.k === "seker").known, true);
  await door();
  await outAgain("kontrol:tansiyon", /\S/);
  await door();
  await ask("ilac:bel");
  assert.equal((await me()).care.ills.find((q) => q.k === "bel").pill, true);
  await ask("terapi");
  assert.match(await page.textContent("#panel .said"), /18:30/);
  await look("Köşe Han, with a Thursday in the book", "", SMALL);
  await ask("dis");
  await page.waitForFunction(() => window.__se.world().player.career.at?.what === "koltuk:koltukta");
  await se(() => window.__se.open("mesai"));
  await look("on the dentist's chair", "koltuk");
  await page.locator("#panel .an [data-w]").first().tap();
  await page.waitForTimeout(150);
  await shut();
  assert.ok((await me()).care.teeth >= 72);
  report.doors = 4;

  // ---- everything there is to say, on the smallest screens ----
  const every = [
    ...Object.entries(ILLS).flatMap(([k, q]) => q.sign.map((x) => [`is:${k}:${x.id}`, x])), ...KEPT.map((x) => [`tut:${x.id}`, x]), ...TOOTH.map((x) => [`dis:${x.id}`, x]), [`dustu:${LOST.id}`, LOST],
    [`koltuk:${CHAIR.id}`, CHAIR], ...TALKS.map((x) => [`terapi:${x.id}`, x]), ...YEARS.map((x) => [`yil:${x.id}`, x]), [`vasiyet:${WILL.id}`, WILL],
  ];
  let moments = 0;
  for (const [what, x] of every) {
    await shut();
    await se((what) => {
      window.__se.world().player.career.at = { k: "aile", id: "beden", m: window.__se.minute(), what, step: 0 };
      window.__se.open("mesai");
    }, what);
    assert.ok(await page.locator("#panel .an .an-kisi").count(), what);
    assert.equal(await page.locator("#panel .an [data-w]").count(), x.ways.length, `${what} can be answered`);
    moments++;
    await look(what, ["is:kalp:anahtar", "terapi:alti", "yil:foto", "dis:uyandi"].includes(what) ? `an-${x.id}` : "", SMALL);
    await se(() => (window.__se.world().player.career.at = null));
  }
  report.moments = moments;

  // ---- the page on one's own body, with everything there can be on it ----
  await shut();
  await se(() => {
    const p = window.__se.world().player,
      m = window.__se.minute();
    p.care.ills = ["tansiyon", "seker", "kalp", "nefes"].map((k, i) => ({ k, st: 0.6 * (i + 1), known: true, pill: i < 3, since: 0, seen: m - i * 9000 }));
    p.care.talk = { n: 5, next: m + 3000, miss: 0 };
    window.__se.open("journal", "life");
  });
  assert.match(await page.textContent("#panel"), /Beden.*Tansiyon.*Şeker.*Kalp.*Nefes darlığı.*Dişler.*Nilgün Hanım/s);
  await page.evaluate(() => [...document.querySelectorAll("#panel h3")].find((h) => /Beden/.test(h.textContent)).scrollIntoView());
  await look("the page on one's own body", "beden");
  await shut();

  // ---- a head turns grey ----
  const heads = [];
  for (const age of [30, 58, 90]) {
    await se((age) => (window.__se.world().player.bio.age = age), age);
    await until((Math.floor((await minute()) / 1440) + 1) * 1440 + 11 * 60, [20.5, 16.5]);
    await page.waitForTimeout(500);
    heads.push(await se(() => window.__se.world().player.closet.gri ?? 0));
    await page.screenshot({ path: join(out, `years-yas-${age}.png`), clip: { x: 95, y: 300, width: 200, height: 220 } });
  }
  assert.equal(heads[0], 0);
  assert.ok(heads[1] >= 1 && heads[2] >= heads[1] && heads[2] >= 2, `grey: ${heads}`);
  const legs = (await me()).care.legs;
  assert.ok(legs < 0.8, `ninety walks at ${legs}`);

  // ---- "Seneye geç": why not ----
  await se(() => {
    const p = window.__se.world().player;
    p.bio.age = 38;
    p.closet.gri = 0;
    Object.assign(p.care, { ills: [], talk: null, teeth: 90, next: 1e9 });
    p.law.heat = 60;
    p.service.st = "yapti";
    p.routine.quiet = ["selam", "mesaj", "para", "saglik", "is", "aile"];
    p.routine.invite = "git";
  });
  await until(await weekday(12), [20.5, 16.5]);
  const year = page.locator('#panel [data-t="gec:yil"]'),
    press = async (code) => {
      if (await page.locator("#panel > .gecis.dur, #panel > .gecis.bitti").count()) await page.waitForTimeout(REST);
      await page.locator(`#panel [data-t="${code}"]`).first().scrollIntoViewIfNeeded();
      await page.locator(`#panel [data-t="${code}"]`).first().tap();
    },
    still = (timeout = 120000) => page.waitForSelector("#panel > .gecis.dur, #panel > .gecis.bitti, #panel > .fight", { timeout }).then((e) => e.getAttribute("class"));
  await se(() => (window.__se.world().player.law.heat = 60));
  await page.tap("#time-open");
  await page.waitForSelector("#panel .zaman");
  assert.equal(await year.isDisabled(), true);
  assert.match(await year.textContent(), /dosyalar/, "and why");
  await look("a year that cannot be let go by", "neden");
  await page.tap("#panel .x");

  // ---- the month that is lived, and a finger on "Dur" in the months that are told ----
  await se(() => (window.__se.world().player.law.heat = 0));
  await page.tap("#time-open");
  await page.waitForSelector("#panel .zaman");
  assert.match(await year.textContent(), /ilk ayını yaşar/);
  await look("a year to be let go by", "seneye");
  const from = await minute();
  let t = Date.now();
  // a finger that is quick enough: on a fast machine the eleven months are over before a tap has found its button
  await se(() => {
    window.__finger = true;
    const go = () => {
      if (!window.__finger) return;
      const b = document.querySelector('#panel [data-t="dur"]');
      if (window.__se.world().paper !== undefined && b) b.click();
      else requestAnimationFrame(go);
    };
    go();
  });
  await press("gec:yil");
  await page.waitForSelector("#panel > .gecis:not(.dur):not(.bitti)", { timeout: 20000 });
  let stops = 0,
    told = false;
  for (let i = 0; i < 60 && !told; i++) {
    if (await page.locator("#panel > .gecis.dur").count()) {
      stops++;
      await se(() => (window.__se.world().fight = null));
      const answers = page.locator("#panel .gecis .menu.cevap button, #panel .gecis .an [data-w]");
      if (await answers.count()) {
        await page.waitForTimeout(REST);
        await answers.first().tap().catch(() => {});
        await page.waitForTimeout(REST);
      }
      if (await page.locator('#panel [data-t="surdur"]').count()) await press("surdur");
    }
    told = await page.waitForFunction(() => window.__se.world().paper !== undefined, null, { timeout: 4000 }).then(() => true, () => false);
  }
  assert.ok(told, "the eleven months begin");
  report.lived = (Date.now() - t) / 1000;
  let kind = await still();
  await se(() => (window.__finger = false)); // a question may have come up first: the finger must not come down on the next year instead
  const mid = await minute();
  assert.ok(mid > from + 29 * 1440 && mid < from + 330 * 1440, `stopped after ${(mid - from) / 1440} days`);
  await look("stopped in the middle of the year", "dur");
  // the street wakes up around whoever has stopped
  if (!kind.includes("bitti")) {
    await se(() => (window.__se.world().player.career.at = null));
    await press("dur").catch(() => 0);
    kind = await still(5000).catch(() => "");
  }
  await press("devral").catch(() => 0);
  await page.waitForSelector("#panel", { state: "hidden", timeout: 8000 });
  const before = await minute();
  await page.waitForFunction((m) => window.__se.minute() > m, before, { timeout: 20000 });
  assert.equal(await se(() => window.__se.world().paper ?? null), null, "days are days again");
  await page.waitForTimeout(600);
  await page.screenshot({ path: join(out, "years-sokak.png") });

  // ---- and on to the end, from where it was left ----
  await page.tap("#time-open");
  await page.waitForSelector("#panel .zaman");
  assert.match((await page.textContent('#panel [data-t="gec:kalan"]')) ?? "", /Kaldığın yerden/);
  t = Date.now();
  await press("gec:kalan");
  for (let i = 0; i < 40; i++) {
    kind = await still(180000);
    if (kind.includes("bitti")) break;
    stops++;
    await se(() => (window.__se.world().fight = null));
    const answers = page.locator("#panel .gecis .menu.cevap button, #panel .gecis .an [data-w]");
    if (await answers.count()) {
      await page.waitForTimeout(REST);
      await answers.first().tap().catch(() => {});
      await page.waitForTimeout(REST);
    }
    await press("surdur");
  }
  assert.ok(kind.includes("bitti"), "the year ends");
  report.rest = (Date.now() - t) / 1000;
  report.stops = stops;
  assert.equal(await minute(), passEnd(from, await minute()), "on the morning it was meant to");
  assert.match(await page.textContent("#panel .gecis.bitti"), /sonra/);
  await look("the story of it", "hikaye");
  report.story = (await page.locator("#panel .gecis.bitti p:not(.eyebrow)").allTextContents()).length;
  assert.ok(report.story >= 4);
  await press("devral");
  await page.waitForSelector("#panel", { state: "hidden" });

  report.looked = looked;
  report.problems = [...new Set(problems)];
  report.errors = [...new Set(errs)];
  await ctx.close();
  assert.deepEqual(report.problems, [], report.problems.slice(0, 5).join(" | "));
  assert.deepEqual(report.errors, [], report.errors.join(" | "));
  return report;
}
/** The end that was asked for: the hour the alarm is set to, a year after the next one. */
const passEnd = (from, m) => {
  const next = (Math.floor(from / 1440) + (from % 1440 >= 420 ? 1 : 0)) * 1440 + 420;
  return next + 364 * 1440 === m ? m : -1;
};
