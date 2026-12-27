// The metrobus on the real page (sim/street/metrobus.ts, render/yol/metrobus.ts): the stairs in the street, the page at the foot of them, the platform
// with its choice, the ride with whatever can be done on it, a telephone held upright and one laid down, and the machine that gives money back.
import assert from "node:assert/strict";
import { audit } from "./phone.mjs";
import { life } from "./road.mjs";

export async function metrobusChecks(browser, base, out) {
  const problems = [], gordu = new Set();
  let looked = 0, tur = 0;
  const ctx = await browser.newContext({ viewport: { width: 390, height: 632 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true }),
    { page, errs, se } = await life(ctx, base, true),
    look = async (label, picture, sizes = [[390, 632], [320, 568]]) => {
      for (const [width, height] of sizes) {
        await page.setViewportSize({ width, height });
        await page.waitForTimeout(70);
        looked++;
        for (const b of await se(audit)) problems.push(`${label} at ${width}×${height}: ${b}`);
        if (picture) await page.screenshot({ path: `${out}/metrobus-${picture}-${width}.png` });
      }
      await page.setViewportSize({ width: 390, height: 632 });
      await page.waitForTimeout(60);
    },
    hal = () => se(() => { const w = window.__se.world(), t = w.yolda?.bus; return t?.mb ? { m: window.__se.minute(), k: t.kalkis, in: t.mb.in, yer: t.mb.yer, sen: t.mb.sen, b: [...document.querySelectorAll("#otobus button:not([hidden])")].map((e) => e.dataset.yolcu) } : null; }),
    yerler = await se(() => window.__se.semtler().filter((id) => ["kadikoy", "karagumruk", "balat", "mecidiyekoy", "eyupsultan"].includes(id)));
  assert.ok(yerler.length >= 3);
  for (const id of yerler) await se((k) => window.__se.git(k), id);
  for (const [i, from] of yerler.entries()) {
    const to = from === "kadikoy" ? "karagumruk" : "kadikoy", yan = i % 2 === 1;
    await se((k) => window.__se.git(k), from);
    const k = await se((id) => window.__se.kapilar(id).find((q) => q.tur === "metrobus"), from);
    assert.ok(k, `${from}: metrobüs kapısı yok`);
    await se(([x, y, t]) => {
      const s = window.__se, w = s.world();
      s.skipTo(t);
      window.__sus?.();
      w.weather = { ...w.weather, kind: "clear" };
      w.fight = w.convo = null;
      Object.assign(w.player, { x, y, seat: null, held: null, sleepUntil: 0, energy: 90, hunger: 10, thirst: 0, money: 200 });
    }, [k.x, k.y, [500, 1125, 1390, 760, 1040][i]]);
    await page.waitForTimeout(260);
    if (await se(() => window.__se.target()?.id !== "kapi")) problems.push(`${from}: merdivende başka bir şey çıkıyor (${await se(() => window.__se.target()?.id)})`);
    await page.screenshot({ path: `${out}/metrobus-${from}-sokak.png` });
    await se(() => window.__se.open("svc:kapi"));
    await page.waitForTimeout(160);
    await look(`${from}, merdivende`, `${from}-kapi`);
    const once = await se(() => window.__se.world().player.money);
    const b = page.locator(`#panel [data-svc="git:${to}:metrobus"]`);
    await b.scrollIntoViewIfNeeded();
    await b.tap();
    if (yan) await page.setViewportSize({ width: 667, height: 375 });
    const son = Date.now() + 60_000, bakildi = new Set();
    for (let d = await hal(); d; d = await hal()) {
      assert.ok(Date.now() < son, `${from}: yolculuk bitmedi`);
      const asama = d.m < d.k ? "peron" : d.b.includes("bak") ? "kopru" : d.m >= d.in - 5 ? "inis" : "yol";
      if (!bakildi.has(asama) && d.b.length && d.m >= d.k - 3) {
        bakildi.add(asama);
        await look(`${from}, ${asama}`, `${from}-${asama}`, yan ? [[667, 375], [568, 320]] : [[390, 632], [320, 568]]);
        if (yan) await page.setViewportSize({ width: 667, height: 375 });
        // the words stand under the line, not on it
        const ust = await se(() => [document.querySelector("#otobus header")?.getBoundingClientRect().top ?? 999, parseFloat(getComputedStyle(document.body).getPropertyValue("--serit"))]);
        if (ust[0] < ust[1] - 1) problems.push(`${from}, ${asama}: yazı hat şeridinin üstünde (${ust})`);
      }
      for (const v of d.b) gordu.add(v);
      const v = ["orta", "bak", "tutun", "canta", "yanas", "ilerle"].find((x) => d.b.includes(x) && !(x === "orta" && d.sen !== undefined));
      if (v && d.m >= d.k - 3) await page.locator(`#otobus [data-yolcu="${v}"]`).tap({ timeout: 700 }).catch(() => undefined);
      await page.waitForTimeout(110);
    }
    tur++;
    await page.setViewportSize({ width: 390, height: 632 });
    await page.waitForTimeout(900);
    assert.equal(await se(() => window.__se.world().place), to);
    await se(() => window.__se.open("svc:kapi"));
    await page.waitForTimeout(160);
    await look(`${to}, iade`, `${from}-iade`);
    const orta = await se(() => window.__se.world().player.money);
    await page.locator('#panel [data-svc="iade"]').tap();
    await page.waitForTimeout(160);
    const sonra = await se(() => window.__se.world().player.money);
    assert.ok(orta < once && sonra > orta && sonra < once, `${once} → ${orta} → ${sonra}`);
    await page.keyboard.press("Escape");
  }
  for (const v of ["on", "arka", "bak", "yanas"]) assert.ok(gordu.has(v), `"${v}" düğmesi hiç görünmedi`);
  assert.deepEqual(errs, []);
  await ctx.close();
  assert.deepEqual(problems, []);
  return { tur, looked, dugme: [...gordu].join() };
}
