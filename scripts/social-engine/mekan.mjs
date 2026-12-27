// The places a quarter lives by, on the real page (sim/play/mekan.ts): every door of every quarter that has them, open and shut, and an evening in a
// pavyon from the first glass to the bill: what the page looks like on a telephone, that everything on it can be reached, and what comes of a press.
import assert from "node:assert/strict";
import { SIZES, audit } from "./phone.mjs";
import { life } from "./road.mjs";

/** `only`: the quarters to look at; all of them if left out. */
export async function mekanChecks(browser, base, out, only = (process.env.SE_YER ?? "").split(",").filter(Boolean)) {
  const problems = [];
  let looked = 0;
  const ctx = await browser.newContext({ viewport: { width: 390, height: 632 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true }),
    { page, errs, se } = await life(ctx, base, true),
    shut = async () => {
      for (let i = 0; i < 4 && (await se(() => !document.querySelector("#panel").hidden)); i++) await page.keyboard.press("Escape");
    },
    look = async (label, picture, sizes = [[390, 632], ...SIZES]) => {
      for (const [width, height] of sizes) {
        await page.setViewportSize({ width, height });
        await page.waitForTimeout(60);
        looked++;
        for (const b of await se(audit)) problems.push(`${label} at ${width}×${height}: ${b}`);
        if (height === 632 || width === 320) await page.screenshot({ path: `${out}/mekan-${picture}-${width}.png` });
      }
      await page.setViewportSize({ width: 390, height: 632 });
      await page.waitForTimeout(60);
    },
    door = (q, tod) => se(([q, tod]) => {
      const s = window.__se, w = s.world(), p = w.player;
      s.skipTo(tod);
      window.__sus?.();
      w.fight = null; // (nobody is robbed on the way here)
      for (const n of w.npcs) if (n.id.startsWith(q.id.slice(0, 4))) p.met[n.id] ??= { n: 3, day: 0, facts: 0, small: -1, news: -1 };
      Object.assign(p, { x: q.x, y: q.y, seat: null, held: null, sleepUntil: 0, hunger: 30, energy: 95, thirst: 0, fx: 0, fy: -1, money: 3000 });
      w.convo = null;
      w.weather = { ...w.weather, kind: "clear" };
    }, [q, tod]),
    press = async (id) => {
      const b = page.locator(`#panel [data-svc="${id}"]`);
      await b.scrollIntoViewIfNeeded();
      await b.tap();
      await page.waitForTimeout(260);
    },
    // whatever holds one is let go of, and one stands at the door again
    again = async (q) => {
      await se((q) => Object.assign(window.__se.world().player, { held: null, sleepUntil: 0, energy: 95, x: q.x, y: q.y, seat: null }), q);
      await page.waitForTimeout(120);
      if (await se(() => document.querySelector("#panel").hidden)) await se((id) => window.__se.open(`svc:mekan:${id}`), q.id);
      await page.waitForTimeout(160);
    };
  const yerler = (await se(() => window.__se.semtler())).filter((y) => !only.length || only.includes(y));
  let mekan = 0;
  for (const yer of yerler) {
    await se((y) => window.__se.git(y), yer);
    const l = await se((y) => window.__se.mekanlar(y), yer);
    for (const q of l) {
      mekan++;
      await door(q, (q.saat[0] + 10) % 1440);
      await page.waitForTimeout(260);
      if (await se((id) => window.__se.target()?.id !== `mekan:${id}`, q.id)) problems.push(`${q.id}: kapısında başka bir şey çıkıyor (${await se(() => window.__se.target()?.id)})`);
      await se((id) => window.__se.open(`svc:mekan:${id}`), q.id);
      await page.waitForTimeout(200);
      assert.ok(await page.locator("#panel img.masa").count(), `${q.id}: resmi yok; açık olan: ${(await se(() => document.querySelector("#panel").innerText)).slice(0, 90)}`);
      await look(q.ad, `${yer}-${q.tur}`, mekan <= 3 ? undefined : [[390, 632], [320, 568]]);
      if (q.tur !== "pavyon") {
        await shut();
        continue;
      }
      // an evening: a table, a bottle, a song, somebody who sits down, a dance by the dice, the bill
      await press("masa");
      for (const id of ["sise", "istek", "konuk", "danszar"]) {
        await again(q);
        await press(id);
      }
      await again(q);
      await look("a table with a bottle on it", "masada");
      await press("hesap");
      await look("the bill", "hesap", [[390, 632], [320, 568]]);
      const had = await se(() => window.__se.world().player.money + window.__se.world().player.fin.bank);
      await press("ode");
      const left = await se(() => { const p = window.__se.world().player; return [p.money + p.fin.bank, !!p.masa, document.querySelector("#panel .said")?.textContent]; });
      assert.ok(left[0] < had && !left[1], `${had} → ${left}`);
      // one's own feet on the floor
      await se(() => delete window.__se.world().player.masa);
      await shut();
    }
  }
  assert.ok(mekan >= 5 || only.length, `yalnız ${mekan} mekân bulundu`);
  assert.deepEqual(errs, []);
  await ctx.close();
  assert.deepEqual(problems, []);
  return { mekan, looked };
}
