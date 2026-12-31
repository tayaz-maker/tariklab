// Time in the player's hands, used the way a hand uses it: run by bot.mjs and tour.mjs. The second morning offers it; a
// routine is put together with the buttons; a promise is put off; days are let go by, stopped, answered and gone on with;
// the character lives by themselves until a finger takes the wheel back. Every page is measured at every size of phone,
// and a week is timed on a slow telephone's processor, the same one whatever machine this runs on (PHONE below).
import assert from "node:assert/strict";
import { join } from "node:path";
import { SIZES, audit } from "./phone.mjs";
import { life } from "./road.mjs";

/** A stop that comes up under a finger is not answered by it (ui/app.ts: timeButton). */
const REST = 320;
/** What a piece of work that never changes takes the slow telephone, in milliseconds. This machine is timed over the same work and then slowed down until it is
 * that telephone: "four times slower than this one" was one telephone on a quick machine and another, half as fast, on a busy one, and the week failed or passed by
 * the machine it was given. The work is nobody's in the game, so that a game grown slower cannot hide behind it. */
const PHONE = 145;
const WORK = () => {
  const round = () => {
    const from = performance.now(),
      seen = new Map(),
      folk = Array.from({ length: 64 }, (_, i) => ({ x: i, y: i * 2, need: 0, way: [i, i + 1, i + 2, i + 3] }));
    let sum = 0;
    for (let i = 0; i < 60000; i++) for (const f of folk) {
      const to = f.way[i & 3],
        d = Math.sqrt((to - f.x) ** 2 + (i % 40 - f.y) ** 2) || 1;
      f.x += (to - f.x) / d;
      f.y += (i % 40 - f.y) / d;
      f.need = Math.min(100, f.need + 0.075);
      if ((i & 63) === 0) seen.set((i * 31 + f.way[0]) % 5003, [f.x, f.y]);
      sum += f.need > 66 ? d : (seen.get(i % 5003)?.[0] ?? 0);
    }
    return sum > -1 ? performance.now() - from : 0;
  };
  round();
  return Math.min(round(), round(), round(), round(), round(), round());
};
const MORNING = () => {
  // the morning after the first day, before anything has been set
  const w = window.__se.world(),
    p = w.player;
  w.convo = null;
  window.__se.skipTo(1380);
  window.__se.skipTo(440);
  w.convo = null;
  w.fight = null;
  Object.assign(p, { hunger: 20, energy: 95, sleepUntil: 0, held: null, seat: null, x: 20.5, y: 16.5, money: 900 });
  p.done.zaman = 0;
  p.routine.on = false;
};

export async function timeChecks(browser, base, out) {
  const report = {},
    ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true }),
    { page, errs, se } = await life(ctx, base, true),
    cdp = await ctx.newCDPSession(page).catch(() => null), // only Chromium has one
    problems = [];
  let looked = 0;
  const look = async (label, picture = "") => {
      await page.waitForTimeout(300);
      for (const [width, height] of SIZES) {
        await page.setViewportSize({ width, height });
        await page.waitForTimeout(60);
        looked++;
        for (const b of await se(audit)) problems.push(`${label} at ${width}×${height}: ${b}`);
      }
      await page.setViewportSize({ width: 390, height: 844 });
      if (picture) await page.screenshot({ path: join(out, `time-${picture}.png`) });
    },
    press = async (code) => {
      if (await page.locator("#panel > .gecis.dur, #panel > .gecis.bitti").count()) await page.waitForTimeout(REST);
      await page.locator(`#panel [data-t="${code}"]`).first().scrollIntoViewIfNeeded();
      await page.locator(`#panel [data-t="${code}"]`).first().tap();
    },
    /** The clock, pressed; whoever has just spoken to the player is seen off first. */
    clock = async () => {
      // the box may still be on its way: whether anybody is speaking is asked of the world, not of the screen
      for (let i = 0; i < 25 && (await se(() => !!window.__se.world().convo)); i++) {
        if (await page.locator("#talk").isVisible()) await page.locator("#talk-opts button").last().tap({ timeout: 2000 }).catch(() => {});
        await page.waitForTimeout(200);
      }
      // and whoever has a question of their own is answered, the quiet way
      for (let i = 0; i < 6 && (await se(() => !!window.__se.world().player.career.at || document.querySelector("#panel")?.dataset.page === "mesai")); i++) {
        await page.locator("#panel [data-w^='yol:']").last().tap({ timeout: 2000 }).catch(() => {});
        await page.waitForTimeout(1300); // a die may have to come to rest
        await page.locator("#panel [data-w='kapat']").tap({ timeout: 2000 }).catch(() => {});
        await page.waitForTimeout(150);
      }
      await page.tap("#time-open");
    },
    routine = () => se(() => structuredClone(window.__se.world().player.routine)),
    /** Wait until the days stand still: a stop, the end, or a fight. */
    still = () => page.waitForSelector("#panel > .gecis.dur, #panel > .gecis.bitti, #panel > .fight", { timeout: 60000 }).then((e) => e.getAttribute("class"));

  // ---- offered by itself on the second morning, and not before ----
  assert.equal(await page.locator("#self").isVisible(), false, "the first day says nothing of it");
  await page.tap("#time-open");
  await page.waitForSelector("#panel .zaman");
  assert.match(await page.textContent("#panel .shut"), /ilk günün/);
  assert.equal(await page.locator('#panel [data-t="gec:yarin"]').isDisabled(), true, "the first day cannot be passed over");
  await page.tap("#panel .x");
  await se(MORNING);
  await page.waitForSelector("#self:not([hidden])", { timeout: 5000 });
  assert.match(await page.textContent("#self"), /Günlerini kur/);
  assert.ok(await page.locator("#time-open.glow").count(), "the clock glows");
  await look("the second morning", "morning");
  await page.tap("#self");
  await page.waitForSelector("#panel .new-day");
  await look("time: let it go by", "gec");

  // ---- the routine, button by button ----
  await press("yaprak:duzen");
  await look("time: the routine", "duzen");
  await press("hazir:sporcu");
  let r = await routine();
  assert.deepEqual([r.wake, r.food, r.sport.k], [390, "ev", "idman"], "a ready-made day is put on whole");
  await press("kalk:+");
  await press("yat:-");
  await press("is:cikar");
  await press("isbas:+");
  await press("isgun:0");
  await press("spor:kosu");
  await press("davet:git");
  await press("sus:mesaj");
  await press("oder");
  r = await routine();
  assert.deepEqual([r.wake, r.bed, r.work.k, r.work.from, r.work.days & 1, r.sport.k, r.invite, r.quiet.includes("mesaj"), r.pays], [420, 1320, "cikar", 750, 0, "kosu", "git", true, false], "and every button does what it says");
  await press("davet:sor");
  await press("sus:mesaj");
  await press("oder");

  // ---- the agenda: a promise stands in it, is put off, and stands there again ----
  await se(() => {
    const w = window.__se.world(),
      m = window.__se.minute();
    w.player.phone.meets.push({ who: "nuri", m: m + 600, place: "Karabatak Çay Ocağı", x: 11.5, y: 16.5, st: "soz" });
    w.player.fin.loan = { principal: 9000, rate: 0.016, months: 12, paid: 0, instalment: 830, nextDue: m + 9 * 1440, missed: 0 };
  });
  await press("yaprak:ajanda");
  await press("hangi:nuri");
  await look("time: the agenda", "ajanda");
  const was = await se(() => window.__se.world().player.phone.meets[0].m);
  await page.locator('#panel [data-t^="ertele:nuri"]').last().tap();
  await page.waitForSelector("#panel .said");
  const now = await se(() => ({ meet: window.__se.world().player.phone.meets.find((t) => t.who === "nuri")?.m ?? 0, asks: window.__se.world().player.phone.msgs.at(-1)?.kind }));
  assert.ok(now.meet > was || now.asks === "davet" || !now.meet, `the promise has moved, or another time was named (${JSON.stringify([was, now])})`);
  await se(() => {
    window.__se.world().player.phone.meets = [];
    window.__se.world().player.fin.loan = null;
  });

  // ---- to tomorrow: the wheel comes back at the hour the alarm was set to, with a story ----
  await press("yaprak:gec");
  await press("gec:yarin");
  for (let i = 0; i < 12 && !(await still()).includes("bitti"); i++) await press("surdur");
  assert.equal(await se(() => window.__se.minute() % 1440), 420, "seven in the morning");
  assert.ok((await page.locator("#panel .gecis.bitti p:not(.eyebrow)").count()) >= 1, "with a word on what happened");
  await look("a day later", "hikaye");
  await press("devral");
  await page.waitForSelector("#panel", { state: "hidden" });
  assert.equal((await routine()).on, false);

  // ---- a stop: it says why, can be answered on the spot, leads there, and is gone on from ----
  await se(() => {
    const p = window.__se.world().player;
    Object.assign(p, { hunger: 10, energy: 95 });
    p.rent.due = window.__se.minute() + 45;
    p.rent.warned = 0;
    p.fin.bank = 0;
    p.money = 60;
  });
  await clock();
  await press("gec:hafta");
  let kind = await still();
  for (let i = 0; i < 9 && !(await page.textContent("#panel")).includes("Kira"); i++) {
    assert.ok(!kind.includes("bitti"), "the rent falls due before the week is out");
    await press("surdur");
    kind = await still();
  }
  assert.match(await page.textContent("#panel .olay"), /Kira/);
  assert.ok((await page.textContent("#panel .olay p")).length < 170, "in one sentence");
  await look("stopped: the rent", "dur");
  await press("yerine");
  await page.waitForSelector("#panel .phone");
  assert.equal((await routine()).on, false, "going to see to it, the player is at the wheel");
  // somebody may have begun to speak behind it: the key shuts what lies on top, and leaves the talk where it was
  await se(() => window.__se.world().convo || window.__se.talk("nuri"));
  const talking = await se(() => !!window.__se.world().convo);
  await page.keyboard.press("Escape");
  await page.waitForSelector("#panel", { state: "hidden", timeout: 4000 });
  assert.equal(await se(() => !!window.__se.world().convo), talking, "the telephone is put away before the talk is broken off");
  await clock();
  await page.waitForSelector('#panel [data-t="gec:kalan"]');
  await look("time: where it was left", "kalan");
  // stopped by hand, in the middle of it
  await se(() => {
    // a life in which little comes up: what is to stop the days here is the finger, not hunger, a feast or somebody with a job to offer
    const p = window.__se.world().player;
    Object.assign(p.routine, { quiet: ["selam", "mesaj", "para", "saglik", "is", "aile", "takvim"], invite: "git" });
    Object.assign(p, { money: 9000, hunger: 15, energy: 95 });
    p.phone.who = p.phone.who.slice(0, 1);
  });
  await press("gec:ay");
  // something may come up, or the month be over, in the very moment the finger goes down; then one goes on and tries again
  for (let i = 0; i < 20 && report.stopMs === undefined; i++) {
    const at = await page.locator('#panel .akar [data-t="dur"]').boundingBox({ timeout: 1000 }).catch(() => null);
    if (at) {
      const from = Date.now();
      await page.touchscreen.tap(at.x + at.width / 2, at.y + at.height / 2);
      const kind = await still(),
        ms = Date.now() - from;
      if (kind.includes("bitti") && (await page.locator('#panel [data-t="surdur"]').count())) report.stopMs = ms;
    }
    if (report.stopMs === undefined) await press((await still()).includes("dur") ? "surdur" : "tekrar");
  }
  assert.ok(report.stopMs < 1500, `a finger on "Dur" stops it (${report.stopMs} ms)`);
  // the character goes on alone, until a finger says otherwise
  if (!(await page.locator('#panel [data-t="canli"]').count())) await press("devral").then(() => clock());
  await press("canli");
  await page.waitForSelector("#self:not([hidden])");
  await page.waitForFunction(() => /Düzenini yaşıyor/.test(document.querySelector("#self").textContent));
  await look("living by the routine", "canli");
  assert.equal((await routine()).on, true);
  await page.waitForTimeout(700);
  if (await page.locator("#prompt").isVisible()) await page.tap("#prompt");
  else await page.tap("#self");
  assert.equal((await routine()).on, false, "one touch and the wheel is the player's");
  // the same list on the telephone
  await se(() => window.__se.phone("ajanda"));
  await look("telephone: the agenda");
  await page.tap("#panel .ph-nav button:last-child");
  assert.deepEqual(problems, [], `every target is 44×44 and nothing spills (${looked} looks)`);

  // ---- a fight on the way stops everything, is fought, and the days wait behind it ----
  await clock();
  await press("gec:ay");
  await se(() => window.__se.fight({ name: "Sarhoş", skill: 1 }));
  await page.waitForSelector("#panel > .fight", { timeout: 15000 });
  await se(() => (window.__se.world().fight.done = "kacti"));
  await se(() => window.__se.open("fight"));
  await page.tap('[data-a="fightclose"]');
  await page.waitForSelector("#panel > .gecis.dur");
  assert.match(await page.textContent("#panel .olay"), /Kavga bitti/);
  await press("devral");

  // ---- a week, on a slow telephone's processor ----
  if (cdp) {
    const week = async (how) => {
      await se(() => {
        const p = window.__se.world().player;
        Object.assign(p, { hunger: 15, energy: 95, money: 900 });
        p.routine.quiet = [];
      });
      await clock(); // the landlady may be standing there, about the rent
      const own = await se(WORK),
        rate = Math.max(1, PHONE / own);
      (report.phone ??= []).push({ own: Math.round(own * 100) / 100, rate: Math.round(rate * 10) / 10 });
      await cdp.send("Emulation.setCPUThrottlingRate", { rate });
      const sec = await se(async ([how, rest]) => {
        let flow = 0,
          from = performance.now();
        document.querySelector(`[data-t="gec:${how}"]`).click();
        for (;;) {
          await new Promise((ok) => requestAnimationFrame(ok));
          if (document.querySelector(".gecis.bitti")) break;
          const go = document.querySelector('.gecis.dur [data-t="surdur"]');
          if (!go) continue;
          flow += performance.now() - from;
          await new Promise((ok) => setTimeout(ok, rest)); // read, and only then answered
          go.click();
          from = performance.now();
        }
        return (flow + performance.now() - from) / 1000;
      }, [how, REST]);
      await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 });
      await press("devral");
      return Math.round(sec * 100) / 100;
    };
    const tries = [await week("hafta")];
    while (Math.min(...tries) >= 5 && tries.length < 3) tries.push(await week("hafta")); // this machine may have been busy
    report.weekSec = tries;
    assert.ok(Math.min(...tries) < 5, `a week goes by in under five seconds (${tries.join(", ")})`);
    report.monthSec = await week("ay");
  }
  // the page put away in the middle of it: the life is where the days had got to
  await clock();
  await press("gec:hafta");
  await page.waitForTimeout(250);
  const m = await se(() => {
    window.dispatchEvent(new Event("pagehide"));
    return window.__se.minute();
  });
  await page.reload();
  await page.waitForFunction(() => window.__se);
  await page.tap("#continue");
  await page.waitForFunction(() => window.__se.world());
  const back = await se(() => window.__se.minute());
  // the days went on until the page was really gone, and were put away once more then: never behind, and not far ahead
  assert.ok(back >= m && back - m < 10 * 1440, `the life goes on from where it was (${back - m} minutes on)`);
  assert.deepEqual([...errs, ...(await se(() => window.__se.errors()))], [], "no errors on a phone");
  await ctx.close();

  // ---- at a desk: the keyboard does it all ----
  {
    const desk = await browser.newContext({ viewport: { width: 1280, height: 720 } }),
      { page: d, errs: wrong, se: at } = await life(desk, base, false);
    await at(MORNING);
    await d.waitForTimeout(300);
    await d.keyboard.press("n");
    await d.waitForSelector("#panel .zaman");
    await d.keyboard.press("n");
    await d.waitForSelector("#panel", { state: "hidden" });
    await d.keyboard.press("n");
    await d.screenshot({ path: join(out, "time-desk.png") });
    await d.click('#panel [data-t="canli"]');
    await d.waitForFunction(() => window.__se.world().player.routine.on && window.__se.world().player.moving, null, { timeout: 20000 });
    await d.keyboard.down("d");
    await d.waitForFunction(() => !window.__se.world().player.routine.on);
    await d.keyboard.up("d");
    await d.keyboard.press("n");
    await d.click('#panel [data-t="gec:hafta"]');
    for (let i = 0; i < 30; i++) {
      const c = await d.waitForSelector("#panel > .gecis.dur, #panel > .gecis.bitti", { timeout: 60000 }).then((e) => e.getAttribute("class"));
      await d.waitForTimeout(REST);
      if (c.includes("bitti")) break;
      await d.keyboard.press("Enter"); // the button in gold has the keyboard
    }
    await d.waitForSelector("#panel > .gecis.bitti");
    await d.screenshot({ path: join(out, "time-desk-story.png") });
    await d.keyboard.press("Escape");
    await d.waitForSelector("#panel", { state: "hidden" });
    assert.deepEqual([...wrong, ...(await at(() => window.__se.errors()))], [], "no errors at a desk");
    await desk.close();
  }
  return { looks: looked, ...report };
}
