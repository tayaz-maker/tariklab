// The one property of a quarter that is no flat (sim/money/ozel.ts), on the real page: its door, the board, the page for sale, bought, and with a trouble
// and a full till; the telephone's list of them; the table at which a street settles its affairs; and the gate at night, for whoever has missed the last boat.
import assert from "node:assert/strict";
import { SIZES, audit } from "./phone.mjs";
import { life } from "./road.mjs";

/** `only`: the quarters to look at; all of them if left out. */
export async function ozelChecks(browser, base, out, only = (process.env.SE_YER ?? "").split(",").filter(Boolean)) {
  const problems = [];
  let looked = 0, mulk = 0;
  const ctx = await browser.newContext({ viewport: { width: 390, height: 632 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true }),
    { page, errs, se } = await life(ctx, base, true),
    shut = async () => {
      for (let i = 0; i < 4 && (await se(() => !document.querySelector("#panel").hidden)); i++) await page.keyboard.press("Escape");
    },
    look = async (label, picture, sizes = [[390, 632], [320, 568]]) => {
      for (const [width, height] of sizes) {
        await page.setViewportSize({ width, height });
        await page.waitForTimeout(60);
        looked++;
        for (const b of await se(audit)) problems.push(`${label} at ${width}×${height}: ${b}`);
        if (picture && width === 390) await page.screenshot({ path: `${out}/ozel-${picture}.png` });
      }
      await page.setViewportSize({ width: 390, height: 632 });
      await page.waitForTimeout(60);
    },
    stand = (x, y, tod) => se(([x, y, tod]) => {
      const s = window.__se, w = s.world(), p = w.player;
      s.skipTo(tod);
      window.__sus?.();
      w.fight = w.convo = null;
      w.weather = { ...w.weather, kind: "clear" };
      Object.assign(p, { x, y, seat: null, held: null, sleepUntil: 0, hunger: 20, energy: 95, thirst: 0, fx: 0, fy: -1, money: 3000 });
      p.fin.bank = 6e6;
    }, [x, y, tod]),
    open = async (id) => {
      await se((id) => window.__se.open(`svc:${id}`), id);
      await page.waitForTimeout(180);
    },
    press = async (id) => {
      const b = page.locator(`#panel [data-svc="${id}"]`);
      await b.scrollIntoViewIfNeeded();
      await b.tap();
      await page.waitForTimeout(200);
    },
    yerler = ["daramcik", ...(await se(() => window.__se.semtler()))].filter((y) => !only.length || only.includes(y));
  for (const yer of yerler) {
    if (yer !== "daramcik") await se((y) => window.__se.git(y), yer);
    const q = await se((y) => window.__se.ozelKapi(y), yer);
    assert.ok(q, `${yer}: özel mülkü yok`);
    mulk++;
    await stand(q.x, q.y, 720);
    await page.waitForTimeout(240);
    if (await se((id) => window.__se.target()?.id !== id, q.id)) problems.push(`${q.id}: kapısında başka bir şey çıkıyor (${await se(() => window.__se.target()?.id)})`);
    await open(q.id);
    assert.ok(await page.locator("#panel img.masa").count(), `${q.id}: resmi yok`);
    await look(`${q.id}, satılık`, `${yer}-satilik`, mulk <= 2 ? [[390, 632], ...SIZES] : undefined);
    await press("al");
    assert.ok(await se((id) => window.__se.world().player.ozel?.some((x) => `ozel:${x.id}` === id), q.id), `${q.id}: alınamadı`);
    await press("onar");
    await se(() => {
      const x = window.__se.world().player.ozel.at(-1);
      delete x.is;
      Object.assign(x, { usta: 2, hal: 61, kasa: 1234.5, toplam: 98765 });
    });
    await shut();
    await stand(q.x, q.y, 1230);
    await open(q.id);
    await look(`${q.id}, çalışırken`, `${yer}-aksam`, mulk <= 2 ? [[390, 632], ...SIZES] : undefined);
    await press("topla");
    assert.equal(await se(() => window.__se.world().player.ozel.at(-1).kasa), 0);
    await shut();
  }
  // the list of them, on the telephone
  await se(() => window.__se.phone("mulk", ""));
  await page.waitForTimeout(200);
  await look("telefonda Mülk", "telefon");
  await shut();
  // a gate at night, away from home
  const uzak = yerler.find((y) => y !== "daramcik");
  if (uzak) {
    if ((await se(() => window.__se.world().place)) !== uzak) await se((y) => window.__se.git(y), uzak);
    const k = await se((y) => window.__se.kapilar(y)[0], uzak);
    await stand(k.x, k.y, 1410);
    await open("kapi");
    assert.ok(await page.locator('#panel [data-svc="yati:oda"]').count(), `${uzak}: geceleme yok`);
    await look("kapıda gece", "gece", [[390, 632], ...SIZES]);
    await press("yati:oda");
    assert.equal(await se(() => window.__se.world().player.held), "yati");
  }
  assert.deepEqual(errs, []);
  await ctx.close();
  assert.deepEqual(problems, []);
  return { mulk, looked };
}
