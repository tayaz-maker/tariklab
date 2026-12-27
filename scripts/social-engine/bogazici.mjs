// Boğaziçi (sim/work/bogazici.ts) on the real page: the past that is chosen and the department under it, the first message, the page of the telephone, the
// table of the clubs and the grass of the campus by day, in the evening with somebody, and in the week of the festival.
import assert from "node:assert/strict";
import { SIZES, audit } from "./phone.mjs";

export async function bogaziciChecks(browser, base, out) {
  const problems = [], errs = [];
  let looked = 0;
  const ctx = await browser.newContext({ viewport: { width: 390, height: 632 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true }),
    page = await ctx.newPage(),
    se = (f, a) => page.evaluate(f, a),
    look = async (label, picture, sizes = [[390, 632], ...SIZES]) => {
      for (const [width, height] of sizes) {
        await page.setViewportSize({ width, height });
        await page.waitForTimeout(80);
        looked++;
        for (const b of await se(audit)) problems.push(`${label} at ${width}×${height}: ${b}`);
        if (picture && width === 390) await page.screenshot({ path: `${out}/bogazici-${picture}.png` });
      }
      await page.setViewportSize({ width: 390, height: 632 });
      await page.waitForTimeout(60);
    },
    shut = async () => {
      for (let i = 0; i < 4 && (await se(() => !document.querySelector("#panel").hidden)); i++) await page.keyboard.press("Escape");
    };
  page.on("pageerror", (e) => errs.push(String(e)));
  page.on("console", (m) => m.type() === "error" && !/favicon|404/.test(m.text()) && errs.push(m.text()));
  await page.goto(`${base}?qa=1&seed=71`);
  await page.locator("#new").tap();
  await page.locator("#creator").waitFor({ state: "visible" });
  await page.locator("#name").fill("Ada");
  await page.locator("#creator-next").tap();
  await page.locator("#creator-next").tap();
  assert.ok(!(await page.locator("#bolum-field").isVisible()), "the department is asked for before the past is chosen");
  await page.locator("#origin").selectOption("gsl");
  assert.equal(await page.locator("#bolum option").count(), 9);
  await page.locator("#bolum").selectOption("bgz.bilgisayar");
  await look("geçmiş", "gecmis");
  await page.locator("#age").fill("20");
  await page.locator("#creator-back").tap();
  await page.locator("#creator-back").tap();
  await page.locator("#rpg-roll").tap();
  assert.match(await page.locator("#creator-sum").innerText(), /Bilgisayar Mühendisliği/);
  await look("özet", "ozet");
  await page.locator("#start").tap();
  await page.waitForFunction(() => window.__se?.world()?.player.school.at?.id === "bgz.bilgisayar");
  await se(() => {
    const p = window.__se.world().player;
    Object.assign(p, { held: null, sleepUntil: 0, energy: 90, hunger: 20, money: 900 });
    window.__se.phone("okul", "");
  });
  await page.waitForTimeout(400);
  assert.match(await page.locator("#panel").innerText(), /kampüste · yol \d+ dk/);
  await look("telefon, Okul", "okul");
  await shut();
  await se(() => window.__se.git("sariyer"));
  const stand = (x, y, tod, day = 0) => se(([x, y, tod, day]) => {
      const s = window.__se, w = s.world(), p = w.player;
      if (day) w.tick += day * 1440 * 10;
      s.skipTo(tod);
      window.__sus?.();
      w.fight = w.convo = null;
      Object.assign(p, { x, y, seat: null, held: null, sleepUntil: 0, hunger: 20, energy: 95, money: 900 });
      for (const id of ["sar.seda", "sar.doruk", "sar.elif"]) {
        const n = w.npcs.find((q) => q.id === id);
        p.met[id] ??= { n: 1, day: 0, facts: 0, small: -1, news: -1 };
        Object.assign(n, { hidden: null, x: x + 2, y: y + 1, act: { type: "bench", until: 1e9 } });
        n.rel.player = 60;
      }
    }, [x, y, tod, day]),
    open = async (id) => {
      await se((id) => window.__se.open(`svc:${id}`), id);
      await page.waitForTimeout(250);
    },
    press = async (id) => {
      const b = page.locator(`#panel [data-svc="${id}"]`);
      await b.scrollIntoViewIfNeeded();
      await b.tap();
      await page.waitForTimeout(250);
    };
  await stand(50.5, 21.5, 1090);
  await open("mekan:sar.kulup");
  await look("kulüp masası", "kulup");
  await press("klb");
  await look("tiyatro", "tiyatro");
  await press("klg");
  await shut();
  await stand(76.5, 19.5, 1270, 1);
  await se(() => Object.assign(window.__se.world().player.love, { who: "sar.seda", stage: 2, since: 0 }));
  await open("mekan:sar.orta");
  const t = await page.locator("#panel").innerText();
  assert.match(t, /Geceyi birlikte geçirin/);
  assert.match(t, /Beraber ders çalışın/);
  await look("çim, akşam", "cim");
  await press("kal");
  assert.match(await page.locator("body").innerText(), /Seda/);
  await shut();
  await ctx.close();
  if (errs.length) problems.push(...errs.slice(0, 5));
  assert.deepEqual(problems, []);
  return { looked };
}
