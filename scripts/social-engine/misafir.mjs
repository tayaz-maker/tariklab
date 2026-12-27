// Ask at the actual stop. A late-night offer must not put the player into the car without a choice.
import assert from "node:assert/strict";
import { join } from "node:path";
import { life } from "./road.mjs";

export async function misafirChecks(browser, base, out) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 632 }, hasTouch: true, isMobile: true });
  try {
    await ctx.addInitScript(() => { localStorage.setItem("tariklab.social-engine.sound", "off"); });
    const { page, se, errs } = await life(ctx, base, true);
    const offer = async (night) => {
      const id = await se((night) => {
        const s = window.__se, w = s.world(), p = w.player;
        // One offer per day. Meet the second driver the following evening.
        if (night) s.skipTo(9 * 60);
        s.skipTo(night ? 21 * 60 : 12 * 60);
        window.__sus();
        const n = w.npcs.find((q) => q.area === w.place && q.age >= 18 && !q.rides && !q.tram && !q.job?.route);
        const spot = night ? { x: 25.5, y: 14.5 } : { x: 42.5, y: 9.5 };
        // (whoever was put on past a night may still be asleep, and a sleeper's hours fly)
        Object.assign(p, spot, { on: null, seat: null, held: null, sleepUntil: 0, hunger: 5, energy: 85, money: 0 });
        w.convo = null;
        p.phone.who = [n.id];
        Object.assign(n, { x: spot.x + 3, y: spot.y, hidden: null, path: [], pi: 0, act: { type: "idle", until: 1e9 }, goal: null, hurt: 0, flu: 0 });
        n.rel.player = 32;
        const carId = 912 + 4 * ((3 - Math.floor(s.minute() / 1440) % 3) % 3);
        w.street = [{ id: carId, k: "araba", x: 45, y: 22.6, v: 0, a: 0, cond: 84, fuel: 0.8, col: 3, how: "other", from: n.id, tax: 0 }];
        return n.id;
      }, night);
      await page.waitForFunction(() => window.__se.target()?.id === "kapi");
      await page.keyboard.press("e");
      await page.waitForSelector(`[data-svc="binme:${id}"]`, { timeout: 6000 });
      return id;
    };
    const driver = await offer(false);
    if (await page.locator('[data-svc="go:kapi:kadikoy"]').count()) await page.locator('[data-svc="go:kapi:kadikoy"]').tap();
    await page.locator(`[data-svc="git:kadikoy:misafir:${driver}"]`).tap();
    await page.locator('[data-yolcu="sor"]').tap({ timeout: 8000 });
    assert.equal(await se(() => window.__se.world().yolda.how), "misafir:" + driver);
    await page.waitForFunction(() => document.querySelector("#otobus p")?.textContent.includes("menemen"));
    await page.screenshot({ path: join(out, "misafir.png") });
    await page.waitForFunction(() => {
      const w = window.__se.world();
      return !w.yolda && !w.player.held && w.place === "kadikoy";
    });
    const next = await offer(true);
    assert.match(await page.textContent("#panel"), /İçki kokusu/);
    await page.locator(`[data-svc="binme:${next}"]`).tap();
    assert.match(await page.textContent("#panel"), /birlikte bekleyelim/);
    assert.ok(await se(() => {
      const w = window.__se.world();
      return w.place === "kadikoy" && !w.yolda && w.player.on === null && !w.player.held && w.player.money === 0;
    }));
    return { looked: 2, errors: errs };
  } finally {
    await ctx.close();
  }
}
