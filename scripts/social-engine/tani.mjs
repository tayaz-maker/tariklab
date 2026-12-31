// What they know somebody by, and who waits behind a door, done with a finger: run by bot.mjs and tour.mjs. The scarf, the boxes over the doors,
// what a deed leaves in the file and the four ways to get it out again, the corner of the screen that says what is looked for; the door of
// somebody whose son is inside, the minibus of a Sunday and the pane of glass. Every page on the eight sizes of phone.
import assert from "node:assert/strict";
import { join } from "node:path";
import { ARANAN, CAM, MASKE } from "../../src/games/social-engine/world/crime/tani.ts";
import { GOZLER } from "../../src/games/social-engine/world/map.ts";
import { SIZES, audit } from "./phone.mjs";
import { life } from "./road.mjs";
import { misread } from "./worst.mjs";

const SMALL = [[320, 568], [667, 375]],
  DAY = 1440;

export async function taniChecks(browser, base, out) {
  const problems = [],
    report = {};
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
      if (picture) await page.screenshot({ path: join(out, `tani-${picture}.png`) });
    },
    shut = async () => {
      for (let i = 0; i < 4 && (await page.locator("#panel").isVisible()); i++) {
        await page.keyboard.press("Escape");
        await page.waitForTimeout(80);
      }
    },
    /** To another minute, standing somewhere, with nobody in the way. */
    to = async (m, at) => {
      await shut();
      await se(([m, at]) => {
        const w = window.__se.world(),
          p = w.player;
        w.tick = (m - 300) * 20 - 4;
        delete w.eco.lev;
        w.toast = w.convo = w.fight = w.chase = null;
        w.weather = { kind: "clear", from: 0, to: 0 };
        Object.assign(p, { held: null, sleepUntil: 0, seat: null, on: null, hunger: 10, energy: 90, x: at[0], y: at[1] });
        p.money = Math.max(p.money, 9000);
        p.career.at = null;
        Object.assign(p.rent, { owed: 0, due: 1e12 });
        window.__sus();
        if (p.omur) Object.assign(p.omur, { acik: [], f: { ...p.omur.f, koru: 1e9 } });
      }, [m, at]);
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
    };
  const box = GOZLER.find((g) => g.id === "bakkal"),
    noon = (d) => d * DAY + 13 * 60;

  // ---- a scarf is bought, and worn ----
  await to(noon(42), [74.5, 10.2]);
  assert.match(await counter("giyim"), /Boyunluk · ₺18/);
  await press("boyunluk");
  assert.equal(await se(() => window.__se.world().player.inv.boyunluk), 1);
  await to(noon(42), [box.x - 1, box.y + 2.2]);
  await page.screenshot({ path: join(out, "tani-sokak.png") });
  assert.match(await counter("suc"), new RegExp(`${box.ad} kamerası bu köşeyi görüyor`));
  await look("a box over the grocer's", "karanlik");
  assert.ok((await press("maske")).includes(MASKE.tak.slice(0, 30)));
  assert.equal(await se(() => window.__se.world().player.law.maske), 1);
  await shut();
  await page.waitForTimeout(300);
  await look("the street with half a face", "maske", SMALL);
  // (a tap that falls while the page is being written again is nobody's: it is pressed until the scarf is down, as a thumb would)
  for (let i = 0; i < 3 && (await se(() => window.__se.world().player.law.maske)); i++) {
    await counter("suc");
    await press("maske");
  }
  assert.ok(!(await se(() => window.__se.world().player.law.maske)), "the scarf comes down again");

  // ---- something is done before it, with a face and with everything that goes with it ----
  await se(() => {
    const w = window.__se.world(),
      p = w.player,
      n = w.npcs.find((q) => q.id === "nuri");
    for (const q of w.npcs) if (q.id !== "nuri") q.hidden = "away";
    Object.assign(n, { hidden: null, x: p.x + 1, y: p.y, path: [], pi: 0 });
    n.act = { type: "idle", until: window.__se.minute() + 30 };
    n.money = 90;
    p.inv.bicak = 1;
    p.cars = [{ id: 70, k: "motor", x: p.x - 1.5, y: p.y, a: 0, v: 0, fuel: 1, cond: 90, col: 1, how: "own", tax: 0 }];
  });
  await counter("suc");
  await press("gasp");
  const file = await se(() => window.__se.world().player.law.charges.at(-1));
  assert.ok(file.who === "nuri" && file.iz.yuz === 1 && file.iz.kam === "bakkal" && file.iz.arac === 70 && file.saat > 40, JSON.stringify(file));
  assert.match(await page.textContent("#panel"), /yüzün \(Nuri Amca\) · montun, üstünde · plakan · saatin/);
  await look("all of it in one line", "dosya");
  await shut();
  await se(() => (window.__se.world().player.law.heat = 45));
  await page.waitForFunction((t) => document.querySelector("#wanted").textContent.includes(t), ARANAN.yuz, { timeout: 5000 });
  await look("what they go by, in the corner", "aranan");
  // whoever it belongs to can be asked before it is fetched
  await se(() => {
    const w = window.__se.world(),
      p = w.player,
      n = w.npcs.find((q) => q.id === "hatice");
    Object.assign(n, { hidden: null, x: p.x + 0.8, y: p.y, path: [], pi: 0 });
    n.act = { type: "idle", until: window.__se.minute() + 60 };
    p.met.hatice = { n: 1, day: 0, facts: 0, small: 0, news: 0 };
    w.npcs.find((q) => q.id === "nuri").hidden = "away";
    // the day may have asked something, and somebody in uniform may have come running, while the corner was looked at eight times
    p.career.at = w.chase = null;
    p.law.heat = 6;
  });
  await shut();
  await se(() => window.__se.talk("hatice"));
  await page.waitForSelector('#talk-opts [data-opt="tanik:kayit-para"]', { timeout: 15000 });
  await page.waitForTimeout(1500);
  await look("asked for a recording", "kayit");
  await page.locator('#talk-opts [data-opt="tanik:kayit-para"]').tap();
  await page.waitForTimeout(300);
  assert.equal(await se(() => window.__se.world().player.law.charges.at(-1).iz.hal), 2);
  await page.locator('#talk-opts [data-opt="bye"]').tap().catch(() => {});

  // ---- the lawyer and one line of it ----
  await to(noon(44), [17.5, 10.2]);
  assert.match(await counter("avukat"), /Dosyayı ayıkla/);
  await look("what could be argued about", "avukat");
  const first = await page.locator('#panel [data-svc^="ayik:"]').first().getAttribute("data-svc");
  assert.match(await press(first), /Selim Bey/);
  assert.equal(await page.locator('#panel [data-svc^="ayik:"]').count(), 0);
  await look("one line at a time", "dilekce", SMALL);
  await se(() => (window.__se.world().player.law.dilek.at = window.__se.minute()));
  await shut();
  await page.waitForFunction(() => !window.__se.world().player.law.dilek, null, { timeout: 40000 });
  assert.ok(await se(() => window.__se.world().player.phone.msgs.some((q) => q.from === "selim")));

  // ---- a box is put out: until it is, however many stones that takes ----
  for (let i = 0; i < 20 && !(await se(() => window.__se.world().kor?.bakkal)); i++) {
    await to((46 + i) * DAY + 23 * 60, [box.x - 0.4, box.y + 1.4]);
    await counter("suc");
    await press("kor");
  }
  assert.ok(await se(() => window.__se.world().kor.bakkal > window.__se.minute()));
  assert.match(await page.textContent("#panel"), /Bu köşeyi gören bir kamera yok/);
  await shut();
  await page.waitForTimeout(400);
  await page.screenshot({ path: join(out, "tani-kor.png") });

  // ---- somebody waits at home ----
  await se(() => {
    const w = window.__se.world(),
      p = w.player;
    p.law.charges = [];
    p.law.heat = 0;
    p.crew.kasa = 2000;
    p.crew.hands = ["baris", "mahmut"].map((id) => ({ id, sadik: 60, ucret: 210, job: "bos", turf: "carsi", since: 0, usta: 0, out: 0, why: "", borc: 0, goz: 0 }));
    Object.assign(p.crew.hands[0], { why: "icerde", out: window.__se.minute() + 60 * 1440 });
  });
  let d = 70;
  while ((d + 1) % 7 !== 6) d++; // a Sunday
  await to(d * DAY + 12 * 60 + 25, [113.5, 10.4]);
  await page.waitForFunction(() => window.__se.world().player.phone.msgs.some((q) => q.from === "anne"), null, { timeout: 60000 });
  await se(() => window.__se.phone("konu", "anne"));
  await look("a mother writes", "anne", SMALL);
  await to(noon(d) + 60, [113.5, 9.6]);
  await page.waitForFunction(() => window.__se.target()?.id === "hane:baris", null, { timeout: 8000 });
  await page.screenshot({ path: join(out, "tani-kapi.png") });
  assert.match(await counter("hane:baris"), /Kurye Barış'ın evi/);
  await look("behind that door", "hane");
  await press("zarf");
  await press("soz");
  assert.ok(await se(() => window.__se.world().player.crew.hands[0].aile.soz === 1));
  await look("an envelope by hand and a word for every Friday", "hane-zarf", SMALL);
  await to(d * DAY + 9 * 60, [27.9, 13.6]);
  await page.waitForFunction(() => window.__se.target()?.id === "gorus", null, { timeout: 8000 });
  await page.screenshot({ path: join(out, "tani-minibus.png") });
  await counter("gorus");
  await look("the minibus of a Sunday", "gorus", SMALL);
  assert.ok((await press("git:baris")).includes(CAM.yol.slice(0, 40)));
  await look("the pane of glass", "cam");
  await press("cam:0");
  await page.waitForFunction(() => document.querySelector("#toast").textContent.includes("reçel"), null, { timeout: 5000 });
  assert.equal(await se(() => window.__se.world().player.held), "gorus");
  await se(() => Object.assign(window.__se.world().player, { held: null, sleepUntil: 0 }));
  await shut();
  await se(() => window.__se.open("map"));
  await page.waitForTimeout(200);
  assert.match(await page.textContent("#panel"), /Kurye Barış'ın evi/);
  await look("the door on the big map", "harita", SMALL);
  await shut();
  report.files = await se(() => window.__se.world().player.law.charges.length);
  await ctx.close();
  return { ...report, looked, problems, errors: errs };
}
