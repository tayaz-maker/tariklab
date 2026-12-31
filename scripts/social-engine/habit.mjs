// What has a hold on one, done with a finger: run by bot.mjs and tour.mjs. Every evening somebody inside speaks up in, both rounds of it, for each of the
// thirteen; everybody who asks, the desk, the ward, Thursday, three neighbours; on the smallest screens. Then a life of its own: the voice comes at its
// hour, is answered, and the page says one night more; and a name on a list is not served.
import assert from "node:assert/strict";
import { join } from "node:path";
import { HUYLAR, IZLER, TEKLIF } from "../../src/games/social-engine/world/body/habits.ts";
import { SES } from "../../src/games/social-engine/world/body/voice.ts";
import { HALKA, KOMSU, SORAN, SUPHE, YATIS, YENI } from "../../src/games/social-engine/world/body/mend.ts";
import { NOBET } from "../../src/games/social-engine/world/body/sabah.ts";
import { SIZES, audit } from "./phone.mjs";
import { life } from "./road.mjs";
import { misread } from "./worst.mjs";

const SMALL = [[320, 568], [667, 375]],
  DAY = 1440;

export async function habitChecks(browser, base, out) {
  const report = {},
    problems = [];
  let looked = 0;
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true }),
    { page, errs, se } = await life(ctx, base, true),
    look = async (label, picture = "", sizes = SIZES) => {
      await page.waitForTimeout(sizes === SMALL ? 40 : 220);
      for (const [width, height] of sizes) {
        await page.setViewportSize({ width, height });
        await page.waitForTimeout(sizes === SMALL ? 30 : 70);
        looked++;
        for (const b of [...(await se(audit)), ...(await se(misread))]) problems.push(`${label} at ${width}×${height}: ${b}`);
      }
      await page.setViewportSize({ width: 390, height: 844 });
      if (picture) await page.screenshot({ path: join(out, `habit-${picture}.png`) });
    },
    shut = async () => {
      for (let i = 0; i < 4 && (await page.locator("#panel").isVisible()); i++) {
        await page.keyboard.press("Escape");
        await page.waitForTimeout(80);
      }
    },
    /** To another minute, standing somewhere, with nobody in the way. */
    to = async (m, at, more = {}) => {
      await se(() => {
        const w = window.__se.world();
        w.player.career.at = null;
        w.convo = w.fight = w.chase = null;
        if (document.querySelector("#panel .an") && !document.querySelector("#panel").hidden) window.__se.open("mesai");
      });
      await shut();
      await se(([m, at, more]) => {
        const w = window.__se.world(),
          p = w.player;
        w.tick = (m - 300) * 20 - 4;
        delete w.eco.lev;
        w.over = null;
        w.toast = null;
        w.weather = { kind: "clear", from: 0, to: 0 };
        Object.assign(p, { held: null, sleepUntil: 0, seat: null, on: null, hunger: 10, energy: 90, money: 4000, x: at[0], y: at[1] });
        Object.assign(p.rent, { owed: 0, due: m + 90000 });
        p.phone.plan = p.career.next = p.family.next = 1e12;
        if (p.care) p.care.next = 1e12; // at seven in the evening a body may have something of its own to say
        p.service.st = "yapti";
        if (p.nizam) p.nizam.adam.next = p.nizam.rica.next = 1e12;
        Object.assign(p, more);
      }, [m, at, more]);
      // the minute that was set, not one more than whatever is read after it: something may come up in it and hold the clock
      await page.waitForFunction((m) => window.__se.minute() >= m, m, { timeout: 20000 });
    },
    noon = (d) => d * DAY + 12 * 60,
    one = (key, m, more = {}) => ({ n: 60, since: 0, top: 60, days: [], birak: 0, slip: -99, ...more }),
    book = (key, m, more = {}, own = {}) => ({ k: { [key]: one(key, m, own) }, istek: 62, kim: key, next: 0, son: -1, had: {}, cevap: [], gece: 0, en: 4, rozet: [], iz: {}, suphe: {}, bilen: {}, yalan: {}, bu: { gun: -1, is: 1, adim: 60, yer: {} }, komsu: {}, f: { hat: 1, ilk: 1e9 }, ...more }),
    /** What has come up, put there by hand and looked at. */
    scene = async (id, what, picture = "", more = {}) => {
      const text = await se(([id, what, more]) => {
        const w = window.__se.world(),
          p = w.player;
        p.career.at = { k: "huy", id, m: window.__se.minute(), what, step: 0, ...more };
        window.__se.open("mesai");
        return document.querySelector("#panel").textContent;
      }, [id, what, more]);
      assert.doesNotMatch(text, /[{}]|undefined|NaN/, `${id} ${what}: ${text.slice(0, 200)}`);
      assert.ok(text.length > 60, `${id} ${what}`);
      await look(`${id} ${what}`, picture, SMALL);
      met++;
    };
  let met = 0;

  // ---- an evening of each of them: asked, and asked again after it has been put down ----
  for (const key of Object.keys(HUYLAR)) {
    const m = noon(48) + 9 * 60;
    await to(m, [24.5, 20.5], { huy: book(key, m, {}, {}), body: { alkol: 0, high: {}, dep: { [key]: 62 }, last: { [key]: m - 2 * DAY }, ill: false } });
    await scene(`aksam:${key}`, key, { alkol: "aksam", kumar: "bahis" }[key] ?? "");
    await scene(`karar:${key}`, "karar", key === "sakin" ? "karar" : "");
    if (TEKLIF[key]) await scene(`teklif:${key}`, key);
    await se(([m]) => (window.__se.world().player.huy.k[Object.keys(window.__se.world().player.huy.k)[0]].birak = m - 2 * 1440), [m]);
    await scene(`ses:${key}`, "uyku", { alkol: "ses", eroin: "ses-cekmece", sakin: "ses-kutu" }[key] ?? "");
  }
  // ---- everything it can say, and that it has not gone ----
  const m = noon(48) + 9 * 60,
    quit = { huy: book("alkol", m, { bilen: { ferhat: 1 }, tedavi: null, borc: { sum: 640, since: 0, asked: 1 }, komsu: { okan: { step: 0, next: 0, iyi: 0 }, aylin: { step: 0, next: 0, iyi: 0 }, arif: { step: 0, next: 0, iyi: 0 } } }, { birak: m - 6 * DAY }), body: { alkol: 0, high: {}, dep: { alkol: 55 }, last: { alkol: m - 6 * DAY }, ill: false } };
  await to(m, [24.5, 20.5], quit);
  for (const id of Object.keys(SES)) await scene("ses:alkol", id, id === "s7" ? "yedinci" : "");
  await scene("ses:alkol", "s7", "hala", { step: 1 });
  for (const id of ["es", "anne", "patron"]) for (const t of SUPHE[id]) await scene(`suphe:${id}`, t.id);
  for (const t of [...SORAN.iyi, ...SORAN.kaydi]) await scene("soran:ferhat", t.id, t.id === "corba" ? "soran" : "");
  await scene("borc:", "borc", "borc");
  for (const what of ["sabah", "oda", "kontrol"]) await scene("poli:", what, what === "oda" ? "poli" : "");
  for (const q of YATIS) await scene("yatis:", q.t.id, { giris: "yatis", uc: "koridor", bahce: "bahce" }[q.t.id] ?? "");
  await scene("taburcu:", "taburcu");
  for (const t of HALKA) await scene("halka:", t.id, t.id === "mum" ? "halka" : "");
  for (const a of Object.keys(IZLER)) await scene(`iz:${a}`, a);
  for (const id of Object.keys(KOMSU)) for (const t of [...KOMSU[id].adim, KOMSU[id].iyi, KOMSU[id].kotu]) await scene(`komsu:${id}`, t.id, t.id === "kravat" ? "komsu" : "");
  for (const t of YENI) await scene("yeni:", t.id);
  await scene("tahlil:", "tahlil");
  await scene("yil:", "yil", "yil");
  await scene("sabah:", "sabah", "sabah");
  await scene("dip:", "dip", "dip");
  for (const what of Object.keys(NOBET)) await scene("nobet:kaan", what, `nobet-${what}`);
  report.met = met;

  // ---- the voice comes at its own hour, is answered with a finger, and the page has one night more ----
  const q = noon(60);
  await se(() => window.__se.sakin(false));
  await to(q + 8 * 60 + 35, [24.5, 20.5], { huy: book("alkol", q, { bilen: { ferhat: 1 }, son: -1 }, { birak: q - 1 * DAY }), body: { alkol: 0, high: {}, dep: { alkol: 52 }, last: { alkol: q - 1.5 * DAY }, ill: false } });
  await se(() => window.__se.speed?.(8));
  await page.waitForSelector("#panel .an-yol", { timeout: 60000 });
  assert.match(await page.textContent("#panel"), /İçinden biri/);
  await se(() => window.__se.speed?.(1));
  await look("the voice, by itself", "", SIZES);
  for (let i = 0; i < 4 && (await page.locator("#panel .an-yol [data-w^='yol:']").count()); i++) {
    const t = page.locator("#panel .an-yol [data-w='yol:t']"),
      s = page.locator("#panel .an-yol [data-w='yol:s']");
    await ((await t.count()) ? t : (await s.count()) ? s : page.locator("#panel .an-yol [data-w='yol:o'], #panel .an-yol [data-w='yol:b']").first()).tap();
    await page.waitForTimeout(160);
  }
  await look("what came of it", "sonra", SMALL);
  await page.locator("#panel [data-w='kapat']").tap();
  assert.ok(await se(() => !window.__se.world().player.career.at), "the evening is over");

  // ---- it is had out, with a finger: a step up, a step down, a swipe; and whoever walks off leaves it to the dice ----
  const ask = async () => {
    await to(noon(60) + 9 * 60, [24.5, 20.5], { huy: book("alkol", q, { bilen: { ferhat: 1 }, istek: 55 }, { birak: q - 3 * DAY }) });
    await se(() => {
      window.__se.world().player.career.at = { k: "huy", id: "ses:alkol", m: window.__se.minute(), what: "sadece", step: 0 };
      window.__se.open("mesai");
    });
    await page.waitForTimeout(120);
    await page.locator("#panel .an-yol [data-w='yol:d']").tap();
    await page.waitForSelector("#panel .yuz");
  };
  await ask();
  await look("the pavement, before it begins", "yuz");
  await page.locator("#panel [data-y='basla']").tap();
  await page.waitForTimeout(400);
  // a step is taken with the next picture that is drawn, however long a busy machine takes over it
  const stands = async (n, why) => {
    await page.waitForFunction((k) => window.__se.yuz()?.hedef === k, n, { timeout: 2500 }).catch(() => undefined);
    assert.equal(await se(() => window.__se.yuz()?.hedef), n, why);
  };
  await stands(2, "one begins in the middle");
  await page.locator("#panel [data-y='1']").tap();
  await stands(3, "a step down");
  await page.waitForTimeout(260);
  const street = await page.locator("#panel .yuz canvas").boundingBox();
  await page.touchscreen.tap(street.x + street.width / 2, street.y + 8);
  await stands(2, "a finger above oneself is a step up");
  await page.waitForTimeout(260);
  await page.locator("#panel [data-y='-1']").tap();
  await stands(1, "and the button takes one as well");
  await look("in the middle of it", "yuz-ortasi", SMALL);
  // sixteen seconds of it, counted in pictures: a machine that draws few of them takes longer over the same street
  await page.waitForFunction(() => !document.querySelector("#panel .yuz"), null, { timeout: 90000 });
  await page.waitForTimeout(200);
  assert.match(await page.textContent("#panel"), /Sokak bitti|Karşıya geçti|omzuna değmedi|o da inatçı/);
  assert.equal(await se(() => window.__se.world().player.huy.f.duel), undefined, "it counts for once");
  await ask();
  await page.locator("#panel [data-y='dur']").tap();
  await page.waitForFunction(() => !document.querySelector("#panel .yuz"));
  assert.match(await page.textContent("#panel"), /Sokak bitti|Karşıya geçti/, "and the dice say how it was");

  // ---- the morning of it: the day's shape, one thing to mean, and why the last one was lost ----
  await to(60 * DAY + 8 * 60 + 40, [24.5, 20.5], { huy: book("alkol", q, { istek: 48, bilen: { ferhat: 1 }, neden: { gun: 59, l: ["istek:78", "ac", "yalniz", "yer", "cevap", "niyet", "kimse", "para", "iyi:4"] } }, { birak: q - 3 * DAY }) });
  await se(() => {
    window.__se.world().player.huy.bu = { gun: 60, is: 0, adim: 0, yer: {}, e: [30, 34, 40] };
    window.__se.open("svc:huy");
  });
  await page.waitForTimeout(200);
  assert.equal(await page.locator("#panel .egri rect").count(), 26, "twenty-four hours, the floor of them, and where one is");
  assert.match(await page.textContent("#panel"), /Neden kaydın[\s\S]*Dayandığın 4 gece duruyor/);
  await look("the morning after", "niyet");
  await page.locator('#panel [data-svc^="niyet:"]').first().tap();
  await page.waitForTimeout(150);
  assert.ok(await se(() => window.__se.world().player.huy.niyet?.gun === 60), "one thing is meant");
  assert.equal(await page.locator('#panel [data-svc^="niyet:"]').count(), 0, "and it is one a morning");
  await look("the morning, meant", "", SMALL);

  // ---- the page about it, from what is in one's pockets ----
  await to(noon(61), [24.5, 20.5], { huy: book("alkol", q, { iz: { karaciger: { st: 0.6, known: true, since: 0 } }, bilen: { anne: 1, ferhat: 1 }, en: 12, cevap: ["para", "uyku"], borc: { sum: 210, since: 0, asked: 0 } }, { days: [55, 56, 58, 59] }), body: { alkol: 0, high: {}, dep: { alkol: 52, sigara: 30, kumar: 34 }, last: { alkol: noon(60), sigara: noon(61) - 60, kumar: noon(60) }, ill: false } });
  await se(() => Object.assign(window.__se.world().player.huy.k, { sigara: { n: 90, since: 0, top: 30, days: [58, 59, 60], birak: 0, slip: -99 }, kumar: { n: 20, since: 0, top: 34, days: [57], birak: 0, slip: -99 } }));
  await se(() => window.__se.open("svc:canta"));
  await page.waitForTimeout(150);
  await look("the pockets of whoever has a habit", "canta");
  await page.locator('#panel [data-svc="go:huy"]').tap();
  await page.waitForTimeout(200);
  assert.match(await page.textContent("#panel"), /Alışkanlıklar[\s\S]*115/);
  await look("the page about it", "sayfa");
  await page.locator('#panel [data-svc="yasak"]').tap();
  await page.waitForTimeout(150);
  assert.ok(await se(() => window.__se.world().player.huy.yasak > window.__se.minute()));
  await page.locator('#panel [data-svc="birak:alkol"]').tap();
  await page.waitForSelector("#panel .an-yol", { timeout: 6000 });
  assert.match(await page.textContent("#panel"), /Karar/);
  await page.locator("#panel .an-yol [data-w='yol:hasan']").tap();
  await page.waitForTimeout(150);
  await page.locator("#panel [data-w='kapat']").tap();
  assert.ok(await se(() => window.__se.world().player.huy.k.alkol.birak > 0), "it has been put down");

  // ---- a name on a list is not served; a door on the first floor of Köşe Han is open ----
  await shut();
  await se(() => window.__se.open("svc:ganyan"));
  await page.waitForTimeout(120);
  assert.match(await page.textContent("#panel"), /Adın listede/);
  await look("the tote, for whoever is on the list", "listede", SMALL);
  await to(noon(62), [24.5, 20.5]);
  await se(() => {
    const p = window.__se.world().player;
    p.care ??= { ills: [], teeth: 80, talk: null, floor: 0, check: 0, next: 1e12, f: {} };
    window.__se.open("svc:saglik");
  });
  await page.waitForTimeout(150);
  await page.locator('#panel [data-svc="huy"]').tap();
  await page.waitForTimeout(200);
  assert.equal(await se(() => window.__se.world().player.huy.tedavi?.k), "randevu");
  await ctx.close();
  return { ...report, looked, problems, errors: errs };
}
