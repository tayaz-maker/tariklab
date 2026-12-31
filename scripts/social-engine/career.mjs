// A wage, used the way a hand uses it: run by bot.mjs and tour.mjs. A card in the window is answered on the telephone, the
// interview is walked to and sat through, and a day is worked in every one of the posts: in at the door, whatever comes up
// answered with a finger, out at the bell. Every moment that can come up is laid out on the smallest screens, and the page
// of one's own post is measured at every size, on its first day and thirty years on.
import assert from "node:assert/strict";
import { join } from "node:path";
import { POSTS } from "../../src/games/social-engine/world/work/jobs.ts";
import { ANYWHERE, MOMENTS } from "../../src/games/social-engine/world/work/moments.ts";
import { shutOn } from "../../src/games/social-engine/sim/work/career.ts";
import { SIZES, audit } from "./phone.mjs";
import { life } from "./road.mjs";
import { misread } from "./worst.mjs";

const SMALL = [[320, 568], [667, 375]];

export async function careerChecks(browser, base, out) {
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
      if (picture) await page.screenshot({ path: join(out, `career-${picture}.png`) });
    },
    /** Whoever has just spoken to the player is seen off, and the street stands still for what follows. */
    alone = async () => {
      for (let i = 0; i < 8 && (await page.locator("#talk").isVisible()); i++) {
        await page.locator("#talk-opts button").last().tap({ timeout: 2000 }).catch(() => {});
        await page.waitForTimeout(150);
      }
    },
    /** Whatever page is open is closed; with none open the same key would open the menu. */
    shut = async () => {
      for (let i = 0; i < 4 && (await page.locator("#panel").isVisible()); i++) {
        await page.keyboard.press("Escape");
        await page.waitForTimeout(80);
      }
    },
    doors = async (tab) => {
      await alone();
      await se(() => window.__se.phone("is"));
      await page.locator(`#panel [data-ph="kapi:${tab}"]`).tap();
      await page.waitForTimeout(80);
    },
    /** To a time of day, at a spot, fed and rested, with nobody in the way. */
    at = (tod, x, y) => se(([tod, x, y]) => {
      const w = window.__se.world(),
        p = w.player;
      w.convo = null;
      w.fight = null;
      w.player.law.charges = [];
      p.held = null;
      p.career.next = 0;
      window.__se.skipTo(tod);
      w.convo = null;
      w.fight = null;
      Object.assign(p, { held: null, seat: null, sleepUntil: 0, hunger: 5, energy: 100, x, y });
    }, [tod, x, y]),
    state = () => se(() => structuredClone(window.__se.world().player.career));

  // ---- a card in the window, answered on the telephone ----
  await doors("isim");
  assert.match(await page.textContent("#panel"), /Kadrolu bir işin yok/);
  await look("my post, without one", "isim-yok");
  await doors("kadro");
  const cards = await page.locator('#panel [data-ph^="basvur:"]').count();
  assert.ok(cards >= 3, "somebody is always looking for somebody");
  await look("the posts to be had", "kadro");
  const free = page.locator('#panel [data-ph^="basvur:"]:not([disabled])').first(),
    want = (await free.getAttribute("data-ph")).split(":")[1],
    post = POSTS.find((q) => q.id === want);
  await free.tap();
  await page.waitForTimeout(200);
  const seek = (await state()).seek;
  assert.equal(seek?.post, want, "an interview is asked for");
  await look("an interview to come", "gorusme-bekle");
  await doors("kadro");
  await se(() => window.__se.phone("ajanda"));
  assert.match(await page.textContent("#panel"), /İş görüşmesi/, "it stands in the agenda");

  // ---- walked to, and sat through ----
  await shut();
  await at((seek.m - 10) % 1440, post.x - 3, post.y + 1.2);
  if ((await se(() => window.__se.minute())) < seek.m - 30) {
    await at(1435, post.x, post.y + 3);
    await at((seek.m - 10) % 1440, post.x - 3, post.y + 1.2);
  }
  await alone();
  await doors("kadro");
  await page.locator('#panel [data-ph^="yol:"]').first().tap();
  // somebody may stop the player on the way, as in any street
  for (let i = 0; i < 60 && !(await page.locator("#panel .an").count()); i++) {
    await alone();
    if (/Görüşme/.test((await page.textContent("#prompt")) ?? "")) await page.tap("#prompt").catch(() => {});
    await page.waitForTimeout(250);
  }
  assert.ok(await page.locator("#panel .an").count(), `the interview begins: ${await se(() => JSON.stringify([window.__se.minute(), window.__se.world().player.career.seek, window.__se.world().player.x, window.__se.world().player.y, document.querySelector("#prompt").textContent, document.querySelector("#toast").textContent, document.querySelector("#panel").textContent.slice(0, 200)]))}`);
  const then = await se(() => window.__se.minute());
  await look("the interview", "gorusme");
  assert.equal(await se(() => window.__se.minute()), then, "time stands still while one thinks of an answer");
  for (let i = 0; i < 9 && (await page.locator("#panel .an").count()); i++) {
    const b = page.locator("#panel .an [data-w]"),
      yes = page.locator('#panel .an [data-w="yol:kabul"]');
    if (await yes.count()) await look("the offer", "teklif");
    await ((await yes.count()) ? yes : b.first()).tap();
    await page.waitForTimeout(160);
  }
  report.interview = (await state()).job ? "taken on" : "turned down";

  // ---- a day in every post ----
  report.days = {};
  for (const q of POSTS) {
    await shut();
    // taken on yesterday, and it is a day on which this post works: neither its day off nor a holiday on which it is shut
    await se(([id, days]) => {
      const w = window.__se.world(),
        p = w.player;
      p.career.at = null;
      p.career.seek = null;
      p.held = null;
      for (let i = 0; i < 12; i++) {
        w.convo = null;
        window.__se.skipTo(1439);
        window.__se.skipTo(300);
        if (days[Math.floor(window.__se.minute() / 1440)]) break;
      }
      const m = window.__se.minute(),
        d = Math.floor(m / 1440);
      p.career.job = { post: id, rung: 0, m: m - 1440, up: m - 1440, trial: m + 80000, note: 50, off: false, pay: 1500, day: d - 1, in: 0, miss: 0, worked: 0, since: d - 1, leave: 0, away: 0, mate: 0 };
    }, [q.id, Array.from({ length: 400 }, (_, d) => !!(q.days & (1 << ((d + 1) % 7))) && !shutOn(q, d))]);
    await at(q.from - 8, q.x, q.y);
    const t0 = Date.now();
    let said = "";
    for (let i = 0; i < 40 && (await se(() => window.__se.world().player.held)) !== "mesai"; i++) {
      await alone();
      said = (await page.textContent("#prompt")) ?? "";
      if (/İşbaşı|Vapura bin/.test(said)) await page.tap("#prompt", { timeout: 1000 }).catch(() => {});
      await page.waitForTimeout(150);
    }
    if ((await se(() => window.__se.world().player.held)) !== "mesai") problems.push(`${q.id}: the day did not begin; the button says "${said}", the note "${await page.textContent("#toast")}"`);
    let asked = 0;
    for (let i = 0; i < 90; i++) {
      if (await page.locator("#panel .an").count()) {
        if (!asked++) await look(`a moment at ${q.id}`, "an", SMALL);
        await page.locator("#panel .an [data-w]").first().tap();
      } else if (!(await se(() => window.__se.world().player.held))) break;
      await page.waitForTimeout(150);
    }
    const c = await state();
    if (c.job?.worked !== 1) {
      await page.screenshot({ path: join(out, "career-stuck.png") });
      assert.fail(`${q.id}: no day was worked: ${problems.at(-1)} ${await se(() => JSON.stringify([window.__se.minute() % 1440, window.__se.mode(), Math.floor(window.__se.minute() / 1440), window.__se.world().player.x, window.__se.world().player.y, window.__se.world().player.career.job, window.__se.world().convo, window.__se.world().player.held, window.__se.world().player.career.at, document.querySelector("#panel").hidden, document.querySelector("#panel").textContent.slice(0, 120)]))}`);
    }
    assert.equal(await se(() => window.__se.world().player.held), null, `${q.id}: out at the bell`);
    report.days[q.id] = `${((Date.now() - t0) / 1000).toFixed(1)} s${asked ? `, asked ${asked}×` : ""}`;
  }

  // ---- everything that can come up, on the smallest screens ----
  let moments = 0;
  const show = async (label, at, picture) => {
    await se((at) => {
      const w = window.__se.world();
      w.convo = null;
      w.player.career.at = { ...at, m: window.__se.minute() };
      window.__se.open("mesai");
    }, at);
    assert.ok(await page.locator("#panel .an").count(), label);
    moments++;
    await look(label, picture, SMALL);
  };
  for (const q of POSTS) for (const o of q.id === "lokanta" ? [...MOMENTS[q.id], ...ANYWHERE] : MOMENTS[q.id]) {
    await se((id) => (window.__se.world().player.career.job.post = id), q.id);
    await show(`${q.id}: ${o.id}`, { k: "an", id: q.id, what: o.id });
  }
  for (const k of ["terfi", "zam"]) await show(k, { k, id: POSTS.at(-1).id }, k);
  // the longest one is read to its end, what came of it included
  await page.locator("#panel .an [data-w]").first().tap();
  await look("what came of it", "sonuc", SMALL);
  await page.locator('#panel [data-w="kapat"]').tap();
  assert.equal(await page.locator("#panel").isVisible(), false, "and the page closes");
  report.moments = moments;

  // ---- one's own post, on its first day and after a lifetime of it ----
  await doors("isim");
  await look("my post, new", "isim-yeni");
  await se(() => {
    const w = window.__se.world(),
      c = w.player.career,
      m = window.__se.minute();
    c.days = 7199;
    c.exp = { hizmet: 312, zanaat: 104, buro: 1040, market: 55, guvenlik: 31, kamu: 12, saglik: 9, depo: 7, cagri: 3 };
    c.past = ["lokanta", "firin", "nalbur", "bakkal", "pavyon"].map((post, i) => ({ post, rung: i % 3, from: m - 1440 * 900, to: m - 1440 * 300, why: ["istifa", "kovuldu", "cikarildi", "deneme", "istifa"][i] }));
    Object.assign(c.job, { post: "kamu", rung: 2, m: m - 1440 * 4000, up: m - 1440 * 900, trial: 0, note: 97, pay: 12345.67, worked: 24, leave: 26, miss: 2 });
  });
  await doors("isim");
  await look("my post, after a lifetime", "isim-eski");
  await page.locator('#panel [data-ph="izin:1"]').tap();
  assert.ok((await state()).job.away > 0, "a day off is a day off");
  await page.locator('#panel [data-ph="istifa:sor"]').tap();
  assert.ok((await state()).job, "one press does not end it");
  await page.locator('#panel [data-ph="istifa:evet"]').tap();
  assert.equal((await state()).job, null, "two do");
  await page.waitForTimeout(150);
  assert.match(await page.textContent("#panel"), /Eski işlerin/);
  await look("my post, given up", "isim-biten");
  await shut();

  // ---- two doors in one: the book-keeper's and the travel agent's ----
  const buro = POSTS.find((q) => q.id === "buro"),
    bekle = async (x) => {
      await at(11 * 60, x, buro.y);
      await se((post) => {
        const w = window.__se.world(), p = w.player;
        p.career.seek = { post, m: window.__se.minute() + 10, ref: "" };
        p.career.at = w.convo = null;
        // the pavement is empty: this is about the doors
        for (const n of w.npcs) if (!n.hidden && Math.hypot(n.x - p.x, n.y - p.y) < 5) Object.assign(n, { x: n.x + 12, path: [], pi: 0, goal: null });
      }, buro.id);
    };
  // right before the travel agent's counter, at the hour of the interview: whoever is expected is let in
  const [ax] = await se(() => [window.__se.kapi("acente")[0]]);
  await bekle(ax);
  await page.waitForFunction(() => /Görüşme/.test(document.querySelector("#prompt").textContent), null, { timeout: 5000 });
  // the finger comes down on "Görüşme", one is carried two steps on, and it is lifted: it is still the interview
  await page.locator("#prompt").dispatchEvent("pointerdown");
  await se((x) => (window.__se.world().player.x = x), buro.x + 2.2);
  await page.waitForFunction(() => !/Görüşme/.test(document.querySelector("#prompt").textContent), null, { timeout: 5000 });
  await page.locator("#prompt").dispatchEvent("click");
  await page.waitForSelector("#panel .an", { timeout: 5000 });
  await look("the interview, pressed in passing", "gorusme-gecerken", SMALL);
  await se(() => (window.__se.world().player.career.at = window.__se.world().player.career.seek = null));
  await shut();

  Object.assign(report, { looked, problems: [...new Set(problems)], errors: errs });
  assert.deepEqual(report.problems, []);
  assert.deepEqual(errs, []);
  await ctx.close();
  return report;
}
