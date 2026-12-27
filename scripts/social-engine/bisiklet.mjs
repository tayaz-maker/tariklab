// Buy and ride the bike from a fresh life in each district. No sound context is needed, even for the bell.
import assert from "node:assert/strict";
import { join } from "node:path";
import { driveVoice } from "../../src/games/social-engine/ui/audio.ts";
import { life } from "./road.mjs";

function street() {
  const qa = window.__se, w = qa.world(), p = w.player, c = p.cars[0],
    [x, y] = qa.toScreen(p.x, p.y), { on, music, state } = qa.sound();
  return {
    area: w.place ?? "daramcik", mode: qa.mode(), inside: qa.venue(), sound: [on, music, state],
    inFrame: x > 0 && x < innerWidth && y > 0 && y < innerHeight,
    money: p.money, bank: p.fin.bank, energy: p.energy, x: p.x, riding: p.on, bell: p.phone.f.horn ?? -1,
    taxi: !!(w.taksi || w.yolcu || p.held === "taksi"), count: p.cars.length,
    id: c?.id, kind: c?.k, how: c?.how, fuel: c?.fuel, tax: c?.tax, v: c?.v,
  };
}

export async function bisikletChecks(browser, base, out) {
  const report = {};
  for (const area of ["daramcik", "kadikoy"]) {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 632 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
    try {
      await ctx.addInitScript(() => {
        localStorage.setItem("tariklab.social-engine.sound", "off");
        localStorage.setItem("tariklab.social-engine.music", "off");
      });
      await ctx.clock.install();
      const { page, errs, se, hit } = await life(ctx, base, true);
      await se(async (area) => {
        const qa = window.__se, w = qa.world(), p = w.player;
        if (area !== "daramcik") await qa.git(area);
        window.__sus();
        w.convo = w.toast = p.career.at = null;
        w.weather = { kind: "clear", from: 0, to: 1e9 };
        for (const n of w.npcs) n.hidden = "away";
        w.street = [];
        p.omur.f.kask = 1;
        p.phone.f.stopped = qa.minute();
        p.licence.st = 0;
        p.x = 46;
        p.y = 11.4;
      }, area);
      const foot = await se(street);
      assert.deepEqual([foot.area, foot.inside, foot.riding, foot.count], [area, null, null, 0]);
      assert.deepEqual(foot.sound, [false, false, "none"]);
      await hit('.keys [data-key="KeyT"]');
      await hit('[data-ph="app:arac"]');
      const buy = page.locator('[data-ph="pedal"]');
      assert.match(await buy.textContent(), /Bisiklet al.*240/);
      await buy.tap();
      const card = await page.locator(".ph-job").filter({ hasText: "Şehir bisikleti" }).textContent();
      assert.match(card, /pedal.*yakıtsız/s);
      assert.doesNotMatch(card, /depo|sigorta|çekici|akü/i);
      assert.equal(await buy.count(), 0);
      const bought = await se(street);
      assert.deepEqual([bought.count, bought.kind, bought.how, bought.fuel, bought.tax], [1, "bisiklet", "own", 0, 0]);
      assert.deepEqual([foot.money - bought.money, bought.bank, bought.riding], [240, foot.bank, null]);
      await hit('.ph-nav [data-ph="kapa"]');
      await page.waitForFunction(() => window.__se.target()?.kind === "wheels" && document.querySelector("#prompt").textContent.includes("Bin"));
      await hit("#prompt");
      await page.waitForSelector("#horn");
      assert.equal(await page.getAttribute("#horn", "aria-label"), "Zil");
      assert.equal(await se(() => document.querySelector("#dash-fuel").parentElement.title), "Enerji");
      await hit("#horn");
      await page.clock.pauseAt(await se(() => Date.now() + 60000));
      await page.clock.runFor(400);
      const start = await se(street);
      assert.equal(start.riding, bought.id);
      assert.ok(start.bell > bought.bell);
      await page.keyboard.down("ArrowRight");
      let moving = start;
      for (const ms of [600, 500]) {
        await page.clock.runFor(ms);
        const next = await se(street);
        assert.ok(next.x > moving.x && next.v > 0);
        assert.ok(moving.energy - next.energy >= (next.x - moving.x) * 0.024, "pedalling costs energy per metre");
        assert.deepEqual([next.riding, next.fuel, next.taxi, next.money], [bought.id, 0, false, bought.money]);
        assert.deepEqual(next.sound, [false, false, "none"]);
        assert.equal(driveVoice(next.kind, next.v / 4.6, ms, false), null);
        moving = next;
      }
      assert.ok(moving.x > start.x + 1 && Number(await page.textContent("#dash-v")) > 0);
      assert.deepEqual([moving.mode, moving.inside, moving.inFrame], ["play", null, true]);
      for (const q of ["#panel", "#sleep"]) assert.equal(await page.isVisible(q), false, q);
      await page.screenshot({ path: join(out, `bisiklet-${area}.png`) });
      await page.keyboard.up("ArrowRight");
      await page.clock.runFor(1200);
      assert.equal(await se(() => window.__se.target()?.kind), "off");
      assert.match(await page.textContent("#prompt"), /İn/);
      await page.locator("#prompt").dispatchEvent("click");
      await page.clock.runFor(300);
      const off = await se(street);
      assert.deepEqual([off.riding, off.id, off.v, off.fuel, off.taxi, off.money, off.bank], [null, bought.id, 0, 0, false, bought.money, foot.bank]);
      for (const q of ["#dash", "#horn", "#brake"]) assert.equal(await page.isVisible(q), false, q);
      assert.deepEqual([...errs, ...(await se(() => window.__se.errors()))], []);
      report[area] = { paid: foot.money - off.money, fuel: off.fuel, distance: moving.x - start.x, energy: start.energy - moving.energy };
    } finally {
      await ctx.close();
    }
  }
  return report;
}
