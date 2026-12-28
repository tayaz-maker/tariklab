// The journeys as they are looked at (src/games/social-engine/ui/street/gecit.ts): each way of travelling is begun with the button a hand would press,
// shows the picture that belongs to it and no other, takes about as long as that picture does, and puts one down at the right gate with the street
// back in place. Then the button for whoever has seen it, the shapes of screen, and an eye that has asked for less movement.
import assert from "node:assert/strict";
import { join } from "node:path";
import { life } from "./road.mjs";

const STOP = [42.5, 9.5], THERE = [25.5, 14.5];
export async function gecitChecks(browser, base, out) {
  const problems = [], errors = [];
  let looked = 0;
  const open = async (o) => {
    const ctx = await browser.newContext(o);
    await ctx.addInitScript(() => localStorage.setItem("tariklab.social-engine.sound", "off"));
    const { page, errs, se } = await life(ctx, base, !!o.hasTouch);
    const stand = (at, m, money = 300) => se(([at, m, money]) => {
        const s = window.__se, w = s.world(), p = w.player;
        s.skipTo(m);
        window.__sus();
        w.convo = null;
        p.career.at = null;
        s.rain(false);
        Object.assign(p, { x: at[0], y: at[1], money, hunger: 8, energy: 95, seat: null, on: null });
      }, [at, m, money]),
      gate = async (to, how, at = "kapi") => {
        await page.waitForFunction((at) => window.__se.target()?.id === at, at, { timeout: 8000 });
        await page.keyboard.press("e");
        const nereye = page.locator(`[data-svc="go:kapi:${to}"]`); // a gate with many places asks first where to
        if (await nereye.count()) await nereye.click();
        await page.locator(`[data-svc="git:${to}:${how}"]`).click();
      },
      /** Look on until it is over: what was seen, and for how long. */
      ride = async (name, tur, place) => {
        await page.waitForFunction(() => window.__se.gecit(), null, { timeout: 40000 });
        const from = Date.now();
        let last = -1, shot = false;
        for (;;) {
          const g = await se(() => window.__se.gecit());
          if (!g) break;
          assert.equal(g.tur, tur, name);
          assert.ok(g.t >= last, `${name}: the picture runs backwards`);
          last = g.t;
          if (!shot && g.t > 0.45) {
            shot = true;
            looked++;
            for (const b of await se(fits)) problems.push(`${name}: ${b}`);
            await page.screenshot({ path: join(out, `gecit-${name}.png`) });
          }
          assert.ok(Date.now() - from < 45000, `${name}: it does not end`);
          await page.waitForTimeout(50);
        }
        assert.ok(shot && last > 0.9, `${name}: seen to its end (${last})`);
        assert.deepEqual(await se(() => [window.__se.world().place ?? "daramcik", window.__se.world().player.held, !!window.__se.world().yolda]), [place, null, false], name);
        await page.waitForFunction(() => !document.querySelector("#gecit") && getComputedStyle(document.querySelector("#hud")).visibility === "visible");
        return (Date.now() - from) / 1000;
      };
    return { ctx, page, errs, se, stand, gate, ride };
  };
  /** Nothing of the picture's own hangs out of the screen or lies on something else of it. */
  const fits = () => {
    const bad = [], box = (q) => document.querySelector(q)?.getBoundingClientRect(), b = box("#gecit button"), p = box("#gecit p"), cv = box("#gecit canvas");
    if (!cv || cv.width < innerWidth || cv.height < innerHeight) bad.push("the picture does not fill the screen");
    if (!b || b.width < 44 || b.height < 44) bad.push("the button is too small for a thumb");
    if (b && (b.right > innerWidth || b.bottom > innerHeight)) bad.push("the button hangs out");
    if (b && p?.width && p.right > b.left && p.bottom > b.top) bad.push("the words lie under the button");
    for (const q of document.querySelectorAll("#otobus button")) {
      const r = q.getBoundingClientRect();
      if (!r.width) continue;
      if (b && r.right > b.left && r.bottom > b.top && r.top < b.bottom) bad.push(`"${q.textContent}" lies under the button`);
      if (r.left < 0 || r.right > innerWidth || r.bottom > innerHeight) bad.push(`"${q.textContent}" hangs out`);
    }
    if (document.documentElement.scrollWidth > innerWidth) bad.push("the page has grown wider");
    return bad;
  };

  // ---- there and back again by everything that goes, on a phone held upright ----
  {
    const { ctx, page, errs, se, stand, gate, ride } = await open({ viewport: { width: 390, height: 632 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
    const took = {};
    await stand(STOP, 750);
    await gate("kadikoy", "metro");
    took.metro = await ride("metro", "metro", "kadikoy");
    assert.deepEqual(await se(() => [window.__se.world().player.x, window.__se.world().player.y]), [15.5, 16.5], "up the steps of the station, on the very first visit");
    await stand(THERE, 1070);
    await gate("daramcik", "durak");
    await page.waitForFunction(() => window.__se.gecit() && document.querySelector('#otobus [data-yolcu="bas"]'), null, { timeout: 40000 });
    await page.locator('[data-yolcu="bas"]').tap(); // what V1 lets one do in a bus is done on top of the picture
    took.otobus = await ride("otobus", "otobus", "daramcik");
    await page.setViewportSize({ width: 320, height: 568 });
    await stand(STOP, 1130);
    await gate("kadikoy", "dolmus");
    took.dolmus = await ride("dolmus", "dolmus", "kadikoy");
    await page.setViewportSize({ width: 667, height: 375 });
    await stand(THERE, 1300);
    await se(([x, y]) => { const p = window.__se.world().player; p.licence.st = 3; p.cars = [{ id: 901, k: "motor", x: x + 1.5, y: y + 1.5, v: 0, a: 0, cond: 90, fuel: 1, col: 1, how: "own", tax: 1e9, mua: 1e9 }]; }, THERE);
    await gate("daramcik", "araba");
    took.motor = await ride("motor", "motor", "daramcik");
    await page.setViewportSize({ width: 390, height: 632 });
    await stand(STOP, 900);
    await se(([x, y]) => (window.__se.world().player.cars = [{ id: 902, k: "araba", x: x + 1.5, y: y + 1.5, v: 0, a: 0, cond: 90, fuel: 1, col: 0, how: "own", tax: 1e9, mua: 1e9 }]), STOP);
    await gate("kadikoy", "araba");
    took.araba = await ride("araba", "araba", "kadikoy");
    await stand([18.5, 28.5], 1000);
    // the boats of Kadıköy and of Daramcık both go across; between the two of them runs the tram
    await gate("eminonu", "iskele");
    took.vapur = await ride("vapur", "vapur", "eminonu");
    await stand([83.5, 28.5], 1060);
    await gate("daramcik", "iskele");
    took.donus = await ride("donus", "vapur", "daramcik");
    await stand([24.5, 9.5], 640);
    await gate("kadikoy", "tramvay", "tramvay");
    took.tramvay = await ride("tramvayla", "tramvay", "kadikoy");
    assert.deepEqual(await se(() => [window.__se.world().player.x, window.__se.world().player.y]), [51.5, 9.5], "set down at the Altıyol");
    await stand([51.5, 9.5], 700);
    await gate("daramcik", "tramvay", "tramvay");
    took.geri = await ride("tramvayla-geri", "tramvay", "daramcik");
    await stand([1.5, 25.5], 600);
    await gate("kadikoy", "yaya");
    took.yaya = await ride("yaya", "yaya", "kadikoy");
    for (const [k, s] of Object.entries(took)) assert.ok(s > 2.5 && s < 25, `${k} took ${s} s`);
    errors.push(...errs, ...(await se(() => window.__se.errors())));
    await ctx.close();
  }

  // ---- on a desk: the tram of the street, a neighbour's car, the coach; and past it with a key ----
  {
    const { ctx, page, errs, se, stand, gate, ride } = await open({ viewport: { width: 1280, height: 720 } });
    await stand([10.5, 9.5], 700);
    await page.waitForFunction(() => window.__se.target()?.id === "tramvay", null, { timeout: 8000 });
    await page.keyboard.press("e");
    await page.locator('#panel [data-svc="git4"]').click();
    await ride("tramvay", "tramvay", "daramcik");
    await stand(STOP, 720);
    const who = await se(() => {
      const s = window.__se, w = s.world(), p = w.player, n = w.npcs.find((q) => q.area === w.place && q.age >= 18 && !q.rides && !q.tram && !q.job?.route);
      p.phone.who = [n.id];
      Object.assign(n, { x: 45.5, y: 9.5, hidden: null, path: [], pi: 0, act: { type: "idle", until: 1e9 }, goal: null, hurt: 0, flu: 0 });
      n.rel.player = 32;
      w.street = [{ id: 912 + 4 * ((3 - (Math.floor(s.minute() / 1440) % 3)) % 3), k: "araba", x: 45, y: 22.6, v: 0, a: 0, cond: 84, fuel: 0.8, col: 3, how: "other", from: n.id, tax: 0 }];
      return n.id;
    });
    await gate("kadikoy", `misafir:${who}`);
    await ride("misafir", "misafir", "kadikoy");
    await se(() => window.__se.git("daramcik"));
    await stand([118.6, 12.5], 600);
    await gate("cankaya", "otogar");
    await page.waitForFunction(() => window.__se.gecit()?.t > 0.1);
    const m = await se(() => window.__se.minute());
    await page.screenshot({ path: join(out, "gecit-otogar.png") });
    await page.keyboard.press("Space");
    await page.waitForFunction(() => window.__se.world().place === "cankaya" && !window.__se.world().player.held && !window.__se.gecit(), null, { timeout: 15000 });
    assert.ok((await se(() => window.__se.minute())) - m > 240, "all of the hours have passed");
    // whoever goes to the title on the way leaves no picture behind
    await se(() => window.__se.git("daramcik"));
    await stand(STOP, 750);
    await gate("kadikoy", "metro");
    await page.waitForSelector("#gecit");
    await page.keyboard.press("Escape");
    await page.locator('#panel [data-a="title"], #panel [data-pause="title"], #panel button:has-text("Ana menü")').first().click();
    await page.waitForFunction(() => !document.querySelector("#gecit") && !document.body.classList.contains("in-gecit"));
    errors.push(...errs, ...(await se(() => window.__se.errors())));
    await ctx.close();
  }

  // ---- less movement: one picture that stands still, and a button that is tapped ----
  {
    const { ctx, page, errs, se, stand, gate } = await open({ viewport: { width: 390, height: 632 }, hasTouch: true, isMobile: true, reducedMotion: "reduce" });
    await stand(STOP, 750);
    await gate("kadikoy", "metro");
    await page.waitForSelector("#gecit");
    await page.waitForTimeout(500);
    const still = () => page.evaluate(() => document.querySelector("#gecit canvas").toDataURL());
    assert.equal(await still(), await still(), "it stands still");
    await page.locator("#gecit button").tap();
    await page.waitForFunction(() => window.__se.world().place === "kadikoy" && !document.querySelector("#gecit"), null, { timeout: 15000 });
    looked++;
    errors.push(...errs, ...(await se(() => window.__se.errors())));
    await ctx.close();
  }
  return { looked, problems, errors };
}
