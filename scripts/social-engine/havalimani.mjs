// By air on the real page (sim/street/ucus.ts, render/yol/ucak.ts): the page at the stop, the hall, the gate that whistles, the officer and his stamp, the
// seats, the sky, the belt, and the town on the other side; upright and on its side.
import assert from "node:assert/strict";
import { SIZES, audit } from "./phone.mjs";
import { life } from "./road.mjs";

export async function havalimaniChecks(browser, base, out) {
  const problems = [], gordu = new Set(), adimlar = new Set();
  let looked = 0;
  const ctx = await browser.newContext({ viewport: { width: 390, height: 632 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true }),
    { page, errs, se } = await life(ctx, base, true),
    look = async (label, picture, sizes) => {
      const once = page.viewportSize();
      for (const [width, height] of sizes) {
        await page.setViewportSize({ width, height });
        await page.waitForTimeout(90);
        looked++;
        for (const b of await se(audit)) problems.push(`${label} at ${width}×${height}: ${b}`);
        await page.screenshot({ path: `${out}/havalimani-${picture}-${width}.png` });
      }
      await page.setViewportSize(once);
      await page.waitForTimeout(60);
    },
    hal = () => se(() => { const u = window.__se.world().yolda?.bus?.uc; return u ? { adim: u.adim, p: (window.__se.minute() - u.bas) / Math.max(1, u.bit - u.bas), renk: u.renk, ister: u.gise?.sira[0], damga: u.gise?.damga, b: [...document.querySelectorAll("#otobus button:not([hidden])")].filter((e) => !e.closest("[hidden]")).map((e) => e.dataset.yolcu) } : null; });
  for (const id of ["cankaya", "konak"]) await se((k) => window.__se.git(k), id);
  for (const [tur, yan] of [["ankara", false], ["izmir", true]]) {
    await se(() => window.__se.git("daramcik"));
    await se(() => {
      const s = window.__se, w = s.world(), k = s.kapilar("daramcik").find((q) => q.tur === "durak");
      s.skipTo(500);
      window.__sus?.();
      w.fight = w.convo = null;
      Object.assign(w.player, { x: k.x, y: k.y, seat: null, held: null, sleepUntil: 0, energy: 90, hunger: 10, thirst: 0, money: 900 });
    });
    await page.waitForTimeout(260);
    await se(() => window.__se.open("svc:kapi"));
    await page.waitForTimeout(200);
    const git = page.locator('#panel [data-svc="go:kapi:ucak"]');
    await git.scrollIntoViewIfNeeded();
    await git.tap();
    await page.waitForTimeout(250);
    await look("bilet sayfası", `${tur}-bilet`, [[390, 632], ...SIZES]);
    const b = page.locator(`#panel [data-svc^="uc:${tur}"]`).first();
    await b.scrollIntoViewIfNeeded();
    await b.tap();
    if (yan) await page.setViewportSize({ width: 667, height: 375 });
    const son = Date.now() + 150_000, bakildi = new Set();
    for (let d = await hal(); d; d = await hal()) {
      assert.ok(Date.now() < son, `${tur}: yolculuk bitmedi (${JSON.stringify(d)})`);
      adimlar.add(d.adim);
      // this one goes as if a border lay between, so that the officer is seen as well
      if (d.adim === "guvenlik") await se(() => { const w = window.__se.world(), u = w.yolda.bus.uc; u.dis = true; (w.player.ucus ??= {}).pas = 1e9; });
      const ad = d.damga ? `${d.adim}-damga` : d.adim;
      if (!bakildi.has(ad) && d.p > (d.damga ? 0 : 0.12)) {
        bakildi.add(ad);
        await look(`${tur}, ${ad}`, `${tur}-${ad}`, yan ? [[667, 375], [568, 320]] : [[390, 632], [320, 568]]);
        const ust = await se(() => [document.querySelector("#otobus header")?.getBoundingClientRect().top ?? 999, parseFloat(getComputedStyle(document.body).getPropertyValue("--serit"))]);
        if (ust[0] < ust[1] - 1) problems.push(`${tur}, ${ad}: yazı hat şeridinin üstünde (${ust})`);
      }
      for (const v of d.b) gordu.add(v);
      const v = d.ister && d.b.includes(d.ister) ? d.ister : d.b.find((x) => ["bavul", "cam", "kemer", "cep", "su", "bak", "ikram", "izle", "gez", "kemerb"].includes(x) || x === d.renk);
      if (v) await page.locator(`#otobus [data-yolcu="${v}"]`).tap({ timeout: 700 }).catch(() => undefined);
      await page.waitForTimeout(140);
    }
    await page.setViewportSize({ width: 390, height: 632 });
    await page.waitForTimeout(900);
    assert.equal(await se(() => window.__se.world().place), tur === "ankara" ? "cankaya" : "konak");
    await look(`${tur}, varış`, `${tur}-varis`, [[390, 632]]);
    await se(() => { delete window.__se.world().player.ucus; });
  }
  for (const a of ["yol", "salon", "guvenlik", "pasaport", "kapi", "ucus", "giris", "bant", "sehir"]) if (!adimlar.has(a)) problems.push(`${a}: hiç görülmedi`);
  await ctx.close();
  if (errs.length) problems.push(...errs.slice(0, 5));
  assert.deepEqual(problems, []);
  return { looked, dugme: [...gordu].join() };
}
