// Call the yellow car from each quarter and board it from the street. The game clock
// drives the approach and the fare, including the first load of the other map.
import assert from "node:assert/strict";
import { join } from "node:path";
import { audit } from "./phone.mjs";
import { life } from "./road.mjs";

export async function taksiyolChecks(browser, base, out) {
  const problems = [], errors = [];
  let looked = 0;
  for (const touch of [true, false]) {
    const screen = touch ? "telefon" : "masaustu",
      viewport = touch ? { width: 375, height: 553 } : { width: 1280, height: 720 },
      ctx = await browser.newContext({ viewport, ...(touch ? { hasTouch: true, isMobile: true } : {}) });
    await ctx.clock.install();
    try {
      const { page, se, hit, errs } = await life(ctx, base, touch);
      await se(() => {
        const s = window.__se, w = s.world(), p = w.player;
        window.__sus();
        w.convo = null;
        p.rent.due = 1e12;
        p.career.at = null;
        Object.assign(p, { x: 60.5, y: 12.3, seat: null, money: 400 });
        s.rain(false);
        s.phone("arac");
      });
      await page.waitForSelector("#panel .dama");
      await page.clock.pauseAt(await se(() => Date.now() + 60000));
      for (const [id, label, place, fare] of [
        ["semt-kadikoy", "Kadıköy", "kadikoy", 17.5],
        ["d3", "Bahariye", "kadikoy", 8.75],
        ["semt-daramcik", "Daramcık", "daramcik", 17.5],
      ]) {
        if (id !== "semt-kadikoy") await se(() => window.__se.phone("arac"));
        await page.clock.runFor(250);
        const button = `#panel [data-ph="dama:${id}"]`,
          cross = id.startsWith("semt-"),
          cash = await se(() => window.__se.world().player.money);
        assert.equal(await page.textContent(button), cross ? `${label} · ₺17,50` : label);
        if (id !== "semt-kadikoy") assert.doesNotMatch(await page.textContent("#panel .dama"), /Selvili|Mopede git/);
        if (touch) for (const issue of await se(audit)) problems.push(`${screen} · ${label} · ${issue}`);
        else assert.ok(await se(() => document.documentElement.scrollWidth <= innerWidth));
        looked++;
        if (id === "semt-daramcik") await page.screenshot({ path: join(out, `taksiyol-${screen}-duraklar.png`) });
        for (let n = 0; n < 20 && !(await se(() => !!window.__se.world().taksi)); n++) await hit(button);
        assert.match(await page.textContent("#panel .ph-said"), /34 DMA/);
        assert.equal(await se(() => window.__se.world().taksi.ucret), fare);
        await hit('#panel [data-ph="kapa"]');
        assert.equal(await se(() => {
          const s = window.__se, w = s.world(), t = w.taksi;
          for (let n = 0; n < 60 && t.st === "yolda"; n++) s.skipTo((s.minute() + 1) % 1440);
          if (t.st !== "bekler") return t.st;
          t.oldu = 1; // optional encounters have their own tour, here only the meter should move
          for (const [dx, dy] of [[0, 0.85], [0, -0.85], [1, 0], [-1, 0]]) {
            const x = t.c.x + dx, y = t.c.y + dy;
            if (!s.free(x, y)) continue;
            Object.assign(w.player, { x, y });
            if (s.target()?.id === "taksi") return "taksi";
          }
          return s.target()?.label;
        }), "taksi");
        await page.clock.runFor(300);
        assert.ok((await page.textContent("#prompt")).includes(label));
        if (touch) await hit("#prompt");
        else await page.keyboard.press("KeyE");
        await page.clock.runFor(200);
        assert.equal(await se(() => window.__se.world().player.held), "taksi");
        assert.match(await page.textContent("#sleep-label"), /Taksidesin/);
        if (!cross) await page.screenshot({ path: join(out, `taksiyol-${screen}-bahariye.png`) });
        const road = await se(() => {
          const s = window.__se, w = s.world();
          for (let n = 0; n < 60 && w.player.held === "taksi"; n++) s.skipTo((s.minute() + 1) % 1440);
          return [w.player.held, w.yolda?.how ?? "", w.yolda?.to ?? ""];
        });
        assert.deepEqual(road, cross ? ["yolda", "taksi", place] : [null, "", ""]);
        // A cold map may still be coming over the network. Leave time for it between game minutes.
        if (cross) {
          await page.clock.resume();
          await page.waitForFunction(() => !window.__se.world().player.held);
          await page.clock.pauseAt(await se(() => Date.now() + 60000));
        }
        const arrived = await se(() => {
          const s = window.__se, w = s.world(), p = w.player;
          const result = [w.place ?? "daramcik", p.money, s.free(p.x, p.y), p.held, !!w.yolda];
          for (let n = 0; n < 45 && w.taksi; n++) s.skipTo((s.minute() + 1) % 1440);
          return result;
        });
        assert.deepEqual(arrived, [place, cash - fare, true, null, false]);
        assert.ok(await se(() => !window.__se.world().taksi));
      }
      assert.deepEqual(await se(() => {
        const p = window.__se.world().player;
        return [p.done.taksi, p.done.yolda];
      }), [3, 2]);
      errors.push(...errs, ...(await se(() => window.__se.errors())));
    } finally {
      await ctx.close();
    }
  }
  return { looked, problems, errors };
}
