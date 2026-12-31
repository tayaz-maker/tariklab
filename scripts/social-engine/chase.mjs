// Somebody in uniform behind one, met the way a hand meets them: run by bot.mjs and tour.mjs. The strip over the street while it lasts, on
// every phone; getting out of sight, stopping, and the hand on the shoulder; the workshop, the doors on the hill and the last Saturday of
// the month on the quay, every page of them on the smallest screens.
import assert from "node:assert/strict";
import { join } from "node:path";
import { dateOf } from "../../src/games/social-engine/core/time.ts";
import { meetDay } from "../../src/games/social-engine/sim/street/garage.ts";
import { SIZES, audit } from "./phone.mjs";
import { life } from "./road.mjs";
import { misread } from "./worst.mjs";

const SMALL = [[320, 568], [667, 375]],
  DAY = 1440;

export async function chaseChecks(browser, base, out) {
  const report = {},
    problems = [];
  let looked = 0;
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
  await ctx.clock.install();
  // life() normally waits for an animation frame after turning the phone. While the clock
  // is stopped, supply the frames ourselves, including time for the HUD to update.
  let resize;
  ctx.once("page", (p) => { resize = p.setViewportSize.bind(p); });
  const { page, errs, se } = await life(ctx, base, true),
    turn = async (size, controlled) => {
      if (!controlled) return page.setViewportSize(size);
      await resize(size);
      await page.clock.runFor(160);
    },
    look = async (label, picture = "", sizes = SIZES, extra = null) => {
      await page.waitForTimeout(sizes === SMALL ? 60 : 240);
      for (const [width, height] of sizes) {
        await turn({ width, height }, extra === clear);
        await page.waitForTimeout(sizes === SMALL ? 40 : 80);
        looked++;
        for (const b of [...(await se(audit)), ...(await se(misread)), ...(extra ? await se(extra) : [])]) problems.push(`${label} at ${width}×${height}: ${b}`);
      }
      await turn({ width: 390, height: 844 }, extra === clear);
      if (picture) await page.screenshot({ path: join(out, `chase-${picture}.png`) });
    },
    shut = async () => {
      for (let i = 0; i < 4 && (await page.locator("#panel").isVisible()); i++) {
        await page.keyboard.press("Escape");
        await page.waitForTimeout(80);
      }
    },
    /** To another minute, with nobody in the way: at the wheel of whatever is given, or on foot. */
    to = async (m, at, car = null, more = {}) => {
      await shut();
      await se(([m, at, car, more]) => {
        const w = window.__se.world(),
          p = w.player;
        w.tick = (m - 300) * 20 - 4;
        delete w.eco.lev;
        w.convo = w.fight = null;
        w.over = w.chase = null;
        w.weather = { kind: "clear", from: 0, to: 0 };
        w.toast = null;
        Object.assign(p, { held: null, sleepUntil: 0, seat: null, hunger: 10, energy: 90, money: 3000, x: at[0], y: at[1], on: null, cars: [] });
        Object.assign(p.rent, { owed: 0, due: m + 90000 });
        Object.assign(p.law, { heat: 0, jail: null });
        Object.assign(p.phone.f, { stopped: m, yakalandi: 0 });
        window.__sus();
        p.career.at = null;
        p.licence.st = 3;
        p.service.st = "yapti";
        if (car) {
          p.cars = [{ id: 1, k: "araba", x: at[0], y: at[1], a: 0, v: 0, fuel: 1, cond: 95, col: 3, how: "own", tax: 1e12, ...car }];
          if (!car.parked) p.on = 1;
        }
        Object.assign(p, more);
      }, [m, at, car, more]);
      // the minute that was set, not one more than whatever is read after it: something may come up in it and hold the clock
      await page.waitForFunction((m) => window.__se.minute() >= m, m, { timeout: 20000 });
    },
    /** One of them there, awake to one or not. */
    after = (units, more = {}) => se(([units, more]) => {
      const w = window.__se.world(),
        p = w.player;
      w.chase = { from: window.__se.minute(), why: "gaz", units: units.map((u) => ({ k: "ekip", a: 0, v: 0, to: null, stuck: 0, ...u })), seen: true, lost: 0, need: 300, at: [p.x, p.y], near: 0, ticks: 0, read: 0, ...more };
    }, [units, more]),
    noon = 40 * DAY + 13 * 60,
    /** Nothing on the screen covers what one steers by while they are after one. */
    clear = () => {
      const out = [],
        box = (q) => {
          const el = document.querySelector(q);
          return el && !el.hidden && el.getClientRects().length ? el.getBoundingClientRect() : null;
        },
        strip = box("#chase");
      if (!strip) return ["the strip is not there"];
      if (strip.left < 0 || strip.right > innerWidth || strip.top < 0 || strip.bottom > innerHeight) out.push("the strip runs off the screen");
      for (const q of ["#prompt", "#horn", "#stick", "#dash", ".clock", "#mini-open", "#self", "#goal", "#need", ".feed", "#toast"]) {
        const b = box(q);
        if (b && b.left < strip.right - 1 && b.right > strip.left + 1 && b.top < strip.bottom - 1 && b.bottom > strip.top + 1) out.push(`the strip lies over ${q}`);
      }
      const b = document.querySelector("#chase-stop").getBoundingClientRect();
      if (b.height < 44 || b.width < 44) out.push(`"Dur" is ${Math.round(b.width)}×${Math.round(b.height)}`);
      // A notice temporarily hides the map on short phones. Its column must stay clear even then.
      const right = box(".card.me");
      if (right && strip.right > right.left - 4) out.push("the strip leaves no gap before the map column");
      for (const q of ["#chase-stop", "#mini-open"]) {
        const button = box(q);
        if (!button) continue;
        const y = button.top + button.height / 2;
        for (const x of [button.left + 4, button.left + button.width / 2, button.right - 4]) {
          if (!document.elementFromPoint(x, y)?.closest(q)) out.push(`a tap on ${q} at ${Math.round(x)},${Math.round(y)} would miss`);
        }
      }
      for (const text of document.querySelectorAll("#chase-word, #chase-who")) {
        if (text.scrollWidth > text.clientWidth + 1 || text.getBoundingClientRect().right > b.left) out.push(`${text.textContent} runs into "Dur"`);
      }
      return out;
    };

  // ---- behind one, on the big street ----
  await to(noon, [70, 11.5], {});
  // Neither a slow screenshot nor a slow layout check should give the patrol time to catch up.
  await page.clock.pauseAt(await se(() => Date.now() + 60000));
  await after([{ x: 63, y: 11.5 }]);
  await page.clock.runFor(160);
  await page.waitForSelector("#chase:not([hidden])");
  assert.match(await page.textContent("#chase"), /Görüyorlar|Yetişiyorlar/);
  await page.clock.runFor(500);
  await page.screenshot({ path: join(out, "chase-gunduz.png") });
  await se(() => (window.__se.world().over = null));
  // looked at while it stands still: the world waits
  const hold = () => se(() => {
    const w = window.__se.world();
    w.chase.near = 0;
    w.chase.units.forEach((u, i) => Object.assign(u, { x: w.player.x - 6 - 3 * i, y: w.player.y, v: 0 }));
  });
  for (const size of SIZES) {
    await hold();
    await look("they are behind one", "", [size], clear);
  }
  await hold();
  assert.ok(await se(() => !!window.__se.world().chase && !window.__se.world().convo), "still being chased before stopping");
  assert.ok(await page.locator("#chase-stop").isVisible());
  await page.locator("#chase-stop").tap();
  await page.clock.runFor(250);
  assert.equal(await se(() => window.__se.world().chase), null, "whoever stops has it over with");
  assert.match(await page.textContent("#toast"), /Ceza ₺/);
  await page.clock.resume();

  // ---- out of sight: one's own nose for it, once ----
  await to(noon + 60, [100, 20], {});
  await page.clock.pauseAt(await se(() => Date.now() + 60000));
  await after([{ x: 62, y: 11.5 }], { seen: false, lost: 80 });
  await page.clock.runFor(160);
  await page.waitForFunction(() => /Arıyorlar/.test(document.querySelector("#chase").textContent), null, { timeout: 8000 });
  await look("they are looking", "ariyor", SMALL, clear);
  await page.clock.resume();
  await after([{ x: 62, y: 11.5 }], { seen: false, lost: 80 });
  await page.waitForFunction(() => /Dal/.test(document.querySelector("#prompt")?.textContent ?? "") || window.__se.target()?.id === "dal", null, { timeout: 8000 });
  assert.equal(await se(() => window.__se.target().id), "dal");
  await page.locator("#prompt").tap();
  await page.waitForFunction(() => /🎲 Sokak/.test(document.querySelector("#toast").textContent), null, { timeout: 5000 });
  assert.notEqual(await se(() => window.__se.target()?.id), "dal", "it is asked once");
  // and forgotten altogether
  await after([{ x: 62, y: 11.5 }], { seen: false, lost: 298 });
  await page.waitForFunction(() => !window.__se.world().chase, null, { timeout: 8000 });
  await page.waitForSelector("#chase", { state: "hidden", timeout: 4000 });

  // ---- a hand on the shoulder ---- (whoever lays it there begins to speak without being asked)
  await se(() => window.__se.sakin(false));
  await to(noon + 120, [70, 11.5], {});
  await after([{ x: 69, y: 11.5 }], { near: 25 });
  await page.waitForFunction(() => window.__se.world().convo, null, { timeout: 8000 });
  await page.waitForTimeout(200);
  await look("caught", "yakalandi");
  await page.locator("#talk-opts button").filter({ hasText: "Ellerini göster" }).first().tap();
  await page.waitForTimeout(300);
  assert.equal(await se(() => window.__se.world().chase), null);
  await se(() => (window.__se.world().convo = null));

  // ---- after dark: three of them, and two on foot ----
  await to(noon + 9 * 60, [54, 22.5], { mod: ["neon", "jant"] });
  await after([{ x: 47, y: 22.6 }, { x: 62, y: 22.6, a: Math.PI }, { k: "yaya", x: 50, y: 21 }]);
  await page.waitForTimeout(450);
  await page.screenshot({ path: join(out, "chase-gece.png") });
  await se(() => (window.__se.world().chase = null));

  // ---- the workshop ----
  const doors = [];
  const counter = async (svc, label, picture = "") => {
    await se((s) => window.__se.open(`svc:${s}`), svc);
    await page.waitForTimeout(120);
    const text = await page.textContent("#panel");
    assert.doesNotMatch(text, /[{}]|undefined|NaN/, label);
    doors.push(label);
    await look(label, picture, picture ? SIZES : SMALL);
    return text;
  };
  await to(noon + 1440, [66.9, 7.4], { mod: ["jant"] });
  assert.match(await counter("kaporta", "the workshop, one's own car", "kaporta"), /Jant.*takılı|takılı/s);
  await page.locator('#panel [data-svc="boya:5"]').tap();
  await page.waitForTimeout(200);
  assert.match(await page.textContent("#panel"), /Selami Usta anahtarı aldı/);
  assert.equal(await se(() => window.__se.world().player.cars[0].usta.k), "boya:5");
  await counter("kaporta", "the workshop, the car is with the master");
  await shut();
  await se(() => window.__se.phone("arac"));
  await page.waitForTimeout(150);
  assert.match(await page.textContent("#panel"), /Tulumba Kaporta'da/);
  await look("the telephone knows where it is", "", SMALL);
  await shut();
  await se(() => {
    const w = window.__se.world();
    w.player.cars[0].usta.until = window.__se.minute() + 1;
  });
  await page.waitForFunction(() => window.__se.world().player.cars[0].col === 5 && !window.__se.world().player.cars[0].towed, null, { timeout: 20000 });
  await to(noon + 1500, [66.9, 7.4], { how: "stolen", iz: 1 });
  assert.match(await counter("kaporta", "the workshop, somebody else's car", "arka"), /Parçalat, sat/);
  await page.locator('#panel [data-svc="parca"]').tap();
  await page.waitForTimeout(150);
  assert.equal(await se(() => window.__se.world().player.cars.length), 0);
  await to(noon + 1510, [66.9, 7.4], { how: "rent", k: "scooter", until: 1e12 });
  await counter("kaporta", "the workshop, a hired one");
  await to(noon + 1520, [66.9, 7.4]);
  await counter("kaporta", "the workshop, on foot");
  await to(noon + 20 * 60 - 13 * 60 + 1440 + 600, [66.9, 7.4]);

  // ---- three doors on the hill ----
  await to(noon + 2 * DAY, [84, 7.4], {});
  await counter("garaj", "the doors, nobody's");
  await page.locator('#panel [data-svc="tut"]').tap();
  await page.waitForTimeout(150);
  assert.ok(await se(() => window.__se.world().player.garaj));
  await shut();
  await page.waitForFunction(() => window.__se.target()?.id === "garaj", null, { timeout: 8000 });
  await page.locator("#prompt").tap();
  await page.waitForFunction(() => window.__se.world().player.cars[0].garaj, null, { timeout: 5000 });
  await counter("garaj", "the doors, one inside", "garaj");
  await page.locator('#panel [data-svc="cikar:1"]').tap();
  await page.waitForTimeout(150);
  assert.equal(await se(() => !!window.__se.world().player.cars[0].garaj), false);
  await shut();
  // a door pulled down is the end of it
  await to(noon + 2 * DAY + 90, [84, 7.4], {}, { garaj: { until: 1e12 } });
  await after([{ x: 62, y: 11.5 }], { seen: false, lost: 40, duck: true });
  await page.waitForFunction(() => window.__se.target()?.id === "garaj", null, { timeout: 8000 });
  await page.locator("#prompt").tap();
  await page.waitForFunction(() => !window.__se.world().chase, null, { timeout: 5000 });
  assert.equal(await se(() => window.__se.world().player.cars[0].garaj), true);

  // ---- the last Saturday of the month ----
  let sat = 60;
  while (!meetDay(sat)) sat++;
  assert.equal(dateOf((sat + 7) * DAY).mo !== dateOf(sat * DAY).mo, true);
  await to(sat * DAY + 22 * 60 + 20, [110.5, 25.6], { mod: ["jant", "neon", "egzoz", "ses"], parked: true, x: 111, y: 24.9, a: -1.6, col: 1 });
  await page.waitForTimeout(500);
  await page.screenshot({ path: join(out, "chase-bulusma.png") });
  await counter("bulusma", "the night on the quay", "gece-sayfa");
  await page.locator('#panel [data-svc="gece:goster"]').tap();
  await page.waitForTimeout(150);
  assert.match(await page.textContent("#panel"), /🎲 (Tuttu|Tutmadı)/);
  await look("what they said to it", "", SMALL);
  await shut();
  await page.setViewportSize({ width: 844, height: 390 });
  await page.waitForTimeout(250);
  await page.screenshot({ path: join(out, "chase-bulusma-yatay.png") });
  report.pages = doors.length;
  await ctx.close();
  return { ...report, looked, problems, errors: errs };
}
