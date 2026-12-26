// Living in another quarter, on the real page: going there, its people, a post there and what comes up in it, a story to its first answer, the
// book and the telephone while one is away, and home again on foot. The look of the place itself is semt.mjs.
import assert from "node:assert/strict";
import { SIZES, audit } from "./phone.mjs";
import { life } from "./road.mjs";
import { listed, semtChecks, shortly } from "./semt.mjs";

export async function semtlerChecks(browser, base, out) {
  const problems = [];
  let looked = 0;
  const walked = await semtChecks(browser, base, out, "kadikoy", [[10, 22], [53, 17], [69, 10], [74, 16], [97, 20], [104, 25]]);
  const ctx = await browser.newContext({ viewport: { width: 390, height: 632 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true }),
    { page, errs, se } = await life(ctx, base, true),
    look = async (label, picture) => {
      for (const [width, height] of [[390, 632], ...SIZES]) {
        await page.setViewportSize({ width, height });
        await page.waitForTimeout(60);
        looked++;
        for (const b of await se(audit)) problems.push(`${label} at ${width}×${height}: ${b}`);
        if (height === 632 || width === 320) await page.screenshot({ path: `${out}/semtler-${picture}-${width}.png` });
      }
      await page.setViewportSize({ width: 390, height: 632 });
      await page.waitForTimeout(80);
    },
    shut = async () => {
      for (let i = 0; i < 4 && (await se(() => !document.querySelector("#panel").hidden)); i++) await page.keyboard.press("Escape");
    },
    stand = (x, y) => se(([x, y]) => Object.assign(window.__se.world().player, { x, y, hunger: 10, energy: 95, seat: null }), [x, y]);

  // ---- on foot, up the hill ----
  await se(() => window.__se.skipTo(9 * 60 + 30));
  await stand(1.5, 25.5);
  await page.waitForTimeout(400);
  await page.keyboard.press("e");
  await page.waitForSelector("#panel:not([hidden]) [data-svc^='git:kadikoy:yaya']");
  await look("the end of the shore road", "yaya");
  await page.locator("[data-svc^='git:kadikoy:yaya']").tap();
  await page.waitForFunction(() => window.__se.world().place === "kadikoy" && !window.__se.world().player.held, null, { timeout: 60000 });
  await page.waitForTimeout(600);

  // ---- the posts in the telephone, and an interview at the door ----
  await se(() => {
    const c = window.__se.world().player.career;
    c.job = c.seek = null;
    window.__se.phone("is");
  });
  await page.locator('[data-ph="kapi:kadro"]').tap();
  await page.waitForTimeout(200);
  await look("the posts one hears of", "ilanlar");
  await shut();
  await se(() => {
    const s = window.__se, w = s.world(), c = w.player.career;
    c.seek = { post: "kad.pasaj", m: s.minute() + 10, ref: "" };
  });
  await stand(69.5, 10.2);
  await page.waitForTimeout(500);
  assert.match(await page.textContent("#prompt"), /Görüşmeye gir/);
  await page.keyboard.press("e");
  await page.waitForTimeout(400);
  await look("the interview", "gorusme");
  // answered to the end, whatever comes of it
  for (let i = 0; i < 9 && (await se(() => !document.querySelector("#panel").hidden)); i++) {
    await page.locator("#panel button").first().tap();
    await page.waitForTimeout(350);
  }
  assert.equal(await se(() => window.__se.world().player.career.seek), null, "the interview has been had");
  await se(() => {
    const s = window.__se, w = s.world(), c = w.player.career;
    c.at = null;
    c.seek = null;
    c.job = { post: "kad.pasaj", rung: 0, m: s.minute(), up: s.minute(), trial: s.minute() + 86400, note: 50, off: false, pay: 1404, day: 0, in: 0, miss: 0, worked: 0, since: 0, leave: 0, away: 0, mate: 0 };
  });
  await page.waitForTimeout(400);
  await shut();
  await se(() => { const s = window.__se; s.world().player.career.at = { k: "an", id: "kad.pasaj", what: "miras", m: s.minute() }; });
  await page.waitForTimeout(400);
  assert.match(await page.textContent("#panel"), /dört koli plak/);
  await look("something that comes up in the shop", "an");
  await se(() => (window.__se.world().player.career.at = null));
  await page.waitForTimeout(300);
  await shut();
  await se(() => window.__se.phone("is"));
  await page.locator('[data-ph="kapi:isim"]').tap();
  await page.waitForTimeout(200);
  await look("one's post in another quarter", "isim");
  await shut();

  // ---- a story, to its first answer; and the book ----
  await se(() => {
    const s = window.__se, w = s.world(), n = w.npcs.find((q) => q.id === "kad.muammer");
    Object.assign(n, { x: 53.5, y: 17.5, hidden: null, path: [], pi: 0, goal: null, act: { type: "sit", until: s.minute() + 200 } });
    n.rel.player = 20;
  });
  await stand(54.6, 17.6);
  await page.waitForTimeout(400);
  await se(() => window.__se.talk("kad.muammer"));
  await page.waitForTimeout(400);
  await look("somebody with a story", "konus");
  await page.locator("text=Bu saat neden yedi buçukta").first().tap();
  await page.waitForTimeout(300);
  await look("the story", "hikaye");
  await page.locator("text=Beklerim. Anlatın.").first().tap();
  await page.waitForTimeout(300);
  assert.equal(await se(() => window.__se.world().player.story["kad.muammer"]?.at), "kad.saat2");
  await se(() => window.__se.world().convo && window.__se.talk(""));
  await page.keyboard.press("Escape");
  await shut();
  await se(() => window.__se.open("journal", "stories"));
  await page.waitForTimeout(200);
  assert.match(await page.textContent("#panel"), /Yedi buçuk/);
  await look("the stories in the book", "defter");
  await shut();

  // ---- and what is told of it back home: the job is at the stop ----
  await stand(1.5, 25.5);
  await page.waitForTimeout(400);
  await page.keyboard.press("e");
  await page.waitForSelector("#panel:not([hidden]) [data-svc^='git:daramcik:yaya']");
  await page.locator("[data-svc^='git:daramcik:yaya']").tap();
  await page.waitForFunction(() => !window.__se.world().place && !window.__se.world().player.held, null, { timeout: 60000 });
  await se(() => window.__se.phone("is"));
  await page.locator('[data-ph="kapi:kadro"]').tap();
  await page.waitForTimeout(200);
  // put away at home and taken up again: the post is known by its name before the first minute
  await shut();
  await page.reload();
  await page.waitForFunction(() => window.__se);
  await page.locator("#continue").tap();
  await page.waitForFunction(() => window.__se.world(), null, { timeout: 15000 });
  await se(() => window.__se.phone("is"));
  await page.locator('[data-ph="kapi:isim"]').tap();
  assert.match(await page.textContent("#panel"), /Plakçı yamağı · Plak Pasajı/);
  await look("a post in another quarter, seen from home", "evden");
  const others = await shortly(browser, base, out, listed().filter((id) => id !== "kadikoy"));
  const errors = [...walked.errors, ...errs, ...others.errors];
  await ctx.close();
  return { looked: looked + walked.looked + others.looked, problems: [...walked.problems, ...problems, ...others.problems], errors };
}
