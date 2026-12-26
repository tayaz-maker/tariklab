// The second shelf, with a finger: run by bot.mjs and tour.mjs. Four tools that are ordered from the page; a story of five evenings, read again, put into an
// envelope; a row knitted, and what comes off the needles; a photograph of the place where one stands, and the album it goes into; a bird; a pantry; twelve
// boards; a table with a pile of books on it, a wall with one's own frames, a day on a set. The words and the sums are read by tests/zanaat.test.ts.
import assert from "node:assert/strict";
import { join } from "node:path";
import { TAHTALAR } from "../../src/games/social-engine/world/play/tahta.ts";
import { KARELER, KUSLAR, ORGULER } from "../../src/games/social-engine/world/play/zanaat.ts";
import { SIZES, audit } from "./phone.mjs";
import { life } from "./road.mjs";
import { misread } from "./worst.mjs";

const SMALL = [[320, 568], [667, 375]],
  DAY = 1440,
  HOME = [10.5, 5.5],
  STREET = [30.5, 18.5],
  EMPTY = { yaz: [], oyku: [], sis: null, orulen: [], kare: {}, kus: {}, kavanoz: [], mat: 0, set: null, sira: [], f: { sus: 1 } };

export async function zanaatChecks(browser, base, out) {
  const problems = [];
  let looked = 0,
    met = 0;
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
      if (picture) await page.screenshot({ path: join(out, `zanaat-${picture}.png`) });
    },
    shut = async () => {
      for (let i = 0; i < 4 && (await page.locator("#panel").isVisible()); i++) {
        await page.keyboard.press("Escape");
        await page.waitForTimeout(80);
      }
    },
    /** To another minute, standing somewhere, with nobody and nothing in the way. */
    to = async (m, at, zan = {}, tools = []) => {
      await se(() => {
        const w = window.__se.world();
        w.player.career.at = null;
        w.convo = w.fight = w.chase = null;
        if (document.querySelector("#panel .an") && !document.querySelector("#panel").hidden) window.__se.open("mesai");
      });
      await shut();
      await se(([m, at, zan, tools, empty]) => {
        const w = window.__se.world(),
          p = w.player;
        w.tick = (m - 300) * 20 - 4;
        delete w.eco.lev;
        w.over = w.toast = w.chase = w.olay = null;
        w.weather = { kind: "clear", from: 0, to: 0 };
        for (const n of w.npcs) Object.assign(n, { hidden: n.home, path: [], pi: 0, goal: null, tram: null });
        Object.assign(p, { held: null, sleepUntil: 0, seat: null, on: null, hunger: 20, energy: 95, money: 900, cold: 0, x: at[0], y: at[1], cars: [] });
        p.fin.bank = 9000;
        Object.assign(p.stats, { saglik: 90, moral: 60, guc: 50, itibar: 55, taninirlik: 40 });
        Object.assign(p.rent, { owed: 0, due: m + 90000 });
        p.law.heat = 0;
        p.body.alkol = 0;
        window.__sus();
        if (p.bills) Object.assign(p.bills, { due: [], cut: {} });
        p.service.st = "yapti";
        p.phone.gig = null;
        p.zanaat = { ...structuredClone(empty), ...structuredClone(zan) };
        p.zanaat.f.sus = 1;
        p.house.items = p.house.items.filter((i) => !["daktilo", "orgu", "foto", "durbun"].includes(i.k));
        p.house.orders = [];
        p.house.box = [];
        tools.forEach((k, i) => p.house.items.push({ id: 900 + i, k, x: 8 + i, y: 4 }));
        p.house.rev++;
      }, [m, at, zan, tools, EMPTY]);
      await page.waitForFunction((m) => window.__se.minute() >= m, m, { timeout: 20000 });
    },
    scene = async (id, picture = id.replaceAll(":", "-"), sizes = SMALL) => {
      const text = await se((id) => {
        const p = window.__se.world().player;
        p.career.at = { k: "dis", id: `zan:${id}`, m: window.__se.minute(), what: "zanaat", step: 0, score: 1 };
        window.__se.open("mesai");
        return document.querySelector("#panel").textContent;
      }, id);
      assert.doesNotMatch(text, /[{}]|undefined|NaN/, `${id}: ${text.slice(0, 200)}`);
      assert.ok(text.length > 60, id);
      assert.ok(await page.locator("#panel .an-sahne, #panel .tahta").count(), `${id}: it has a picture`);
      await look(id, picture, sizes);
      met++;
    },
    open = async (id = "zanaat") => {
      await se((a) => window.__se.open(`svc:${a}`), id);
      await page.waitForTimeout(160);
      const t = await page.textContent("#panel");
      assert.doesNotMatch(t, /[{}]|undefined|NaN/, id);
      return t;
    },
    press = async (id) => {
      await page.locator(`#panel [data-svc="${id}"]`).first().tap();
      await page.waitForTimeout(150);
    },
    zan = () => se(() => window.__se.world().player.zanaat),
    /** One of the small games, by somebody who knows it, to its end. */
    play = async (id) => {
      await page.waitForSelector('#panel [data-el="basla"]', { timeout: 5000 });
      await look(`${id}, before`, `${id}-once`, SMALL);
      await page.locator('#panel [data-el="basla"]').tap();
      await page.waitForTimeout(500);
      await se(() => window.__se.elKendi());
      await page.waitForTimeout(2600);
      await look(`${id}, in the middle`, id, SMALL);
      await page.waitForFunction(() => !document.querySelector("#panel .el-alan"), null, { timeout: 60000 });
      met++;
    },
    TOOLS = ["daktilo", "orgu", "foto", "durbun"],
    noon = 540 * DAY + 13 * 60; // a Wednesday in October of the second year

  // ---- nothing on it yet: each of the four is ordered from the page itself ----
  await to(noon, HOME);
  assert.match(await open(), /Yazı[\s\S]*Örgü[\s\S]*Fotoğraf[\s\S]*Kuşlar/);
  await look("an empty shelf", "bos");
  for (const k of TOOLS) await press(`getir:${k}`);
  assert.deepEqual(await se(() => window.__se.world().player.house.orders.map((o) => o.k)), TOOLS, "four tools are on their way");
  met++;
  // and from the first shelf one gets to the second
  await open("hobi");
  await press("go:zanaat");
  assert.match(await page.textContent("#panel"), /İkinci raf/);

  // ---- five evenings, one sentence each ----
  await to(noon, HOME, {}, TOOLS);
  for (let i = 0; i < 5; i++) {
    await se((i) => {
      const w = window.__se.world();
      w.tick += i ? 1440 * 20 : 0;
      Object.assign(w.player, { held: null, sleepUntil: 0, energy: 90 });
      w.player.career.at = null;
      if (w.player.zanaat) w.player.zanaat.f.yazGun = -1;
    }, i);
    await shut();
    await open();
    if (i === 2) await look("a story in the middle", "oyku-yarim");
    await page.locator('#panel [data-svc^="cum:"]').nth(i % 3).tap();
    await page.waitForTimeout(150);
  }
  let z = await zan();
  assert.equal(z.oyku.length, 1, "five sentences are a story");
  await se(() => Object.assign(window.__se.world().player, { held: null, sleepUntil: 0 }));
  await shut();
  await open();
  await press("ac:0");
  await look("a story to be read", "oyku");
  await press("yolla:0");
  assert.equal((await zan()).oyku[0].st, "zarf");
  met += 6;

  // ---- two needles ----
  await to(noon, HOME, {}, TOOLS);
  await open();
  await press("sis:corap");
  await press("elle:orgu");
  await play("ilmek");
  assert.equal((await zan()).sis.n, 1, "an hour of a pair of socks");
  await to(noon, HOME, { sis: { id: "kazak", n: 4, q: 0.6 }, orulen: ORGULER.map((o) => ({ id: o.id, q: 0.7 })) }, TOOLS);
  await open();
  await look("everything one can knit", "orgu");
  await press("giy:1");
  met++;

  // ---- a photograph of the place where one stands ----
  await to(540 * DAY + 13 * 60, [110.5, 23.6], {}, TOOLS); // under the plane tree, in October
  await open();
  await press("elle:foto");
  await play("kare");
  z = await zan();
  assert.ok(Object.keys(z.kare).length <= 1);
  if (z.kare.cinar) assert.equal(z.kare.cinar.d.length, 36 * 24, "what was before one is on it");
  // an album with everything in it, and a notebook
  const d = await se(() => Object.values(window.__se.world().player.zanaat.kare)[0]?.d ?? "0".repeat(864));
  await to(noon, HOME, { kare: Object.fromEntries(KARELER.map((k, i) => [k.id, { q: 0.4 + i * 0.05, m: i, ...(i % 4 ? { d } : {}) }])), kus: Object.fromEntries(KUSLAR.slice(0, 9).map((k) => [k.id, 1])) }, TOOLS);
  await open();
  await look("an album and a notebook", "album");
  await page.locator("#panel .kuslar").scrollIntoViewIfNeeded();
  await page.screenshot({ path: join(out, "zanaat-kuslar.png") });
  met += 2;
  await to(noon, STREET, {}, TOOLS);
  await open();
  await press("bak");
  met++;

  // ---- a pantry ----
  await to(502 * DAY + 11 * 60, HOME, { kavanoz: [{ id: "salca", n: 5, m: 0 }, { id: "recel", n: 3, m: 0 }] }, TOOLS); // the first days of September
  assert.match(await open("mutfak"), /Kiler[\s\S]*Kışa hazırlık/);
  await look("a pantry in September", "kiler");
  await press("kac:1");
  assert.equal((await zan()).kavanoz[1].n, 2);
  await press("kur:salca");
  assert.equal((await zan()).kavanoz.length, 3);
  met += 2;

  // ---- twelve boards ----
  for (let i = 0; i < TAHTALAR.length; i++) {
    await to(noon, [110.5, 23.6], { mat: i });
    await scene(`mat:${i}`, i % 3 ? "" : `mat-${i}`, i % 4 ? SMALL : SIZES);
  }

  // ---- a table, a wall, a day on a set ----
  const kareler = { kare: Object.fromEntries(KARELER.slice(0, 9).map((k, i) => [k.id, { q: 0.6, m: i, d }])) };
  await to(noon, [18.5, 10.4], { kitap: { ad: "Karşı Sandalye", q: 0.6, kalan: 100, imza: noon, kac: 0 } });
  await scene("imza");
  for (const i of [0, 1]) {
    await to(noon, [38.5, 22.6], kareler);
    await scene(`sergi:${i}`);
  }
  for (const k of ["ilan", "sabah", "bekle", "sahne", "cumle", "yayin"]) {
    await to(noon, [38.5, 18.5], { set: { no: 0, st: "yazili", m: noon } });
    await scene(`set:${k}`);
  }
  // one of them answered, and what comes next
  await to(noon, [38.5, 18.5], { set: { no: 0, st: "yazili", m: noon } });
  await scene("set:sabah", "", []);
  await page.locator('#panel [data-w^="yol:"]').first().tap();
  await page.waitForTimeout(200);
  assert.match(await page.textContent("#panel"), /not vardı/);
  met++;

  // ---- the yard behind the cellar: beaten once for the look of it, with a finger on the table ----
  await to(noon + 4 * 60, [77.3, 9.8]);
  assert.match(await open("jeton"), /Avludaki masa[\s\S]*Elif/);
  await look("the cellar and its yard", "avlu");
  await press("tenis");
  await play("raket");
  const dis = await se(() => window.__se.world().player.dis);
  assert.deepEqual(dis.masa, ["elif"], "whoever knows beats the first of them");
  met++;

  // ---- a Thursday at the club ----
  let thursday = 541;
  while (((thursday + 1) % 7) !== 3) thursday++; // the first day of it all was a Tuesday
  await to(thursday * DAY + 23 * 60, [43.5, 3.7]);
  await se(() => {
    const w = window.__se.world();
    w.player.done.sokGece = Math.floor((window.__se.minute() - 300) / 1440);
  });
  assert.match(await open("sokhane"), /Karaoke perşembesi/);
  await look("a microphone that goes round", "karaoke");
  await press("soyle:mars");
  assert.equal(await se(() => window.__se.world().player.done.karaoke), 1);
  met++;

  // ---- what the road sends by post, on the telephone; and the lot, with an inspection and a hatchback for a day ----
  await to(noon, [117.5, 10.6]);
  await se(() => {
    const w = window.__se.world(),
      p = w.player,
      m = window.__se.minute();
    p.licence = { st: 3, at: 0 };
    p.cars = [{ id: 1, k: "araba", x: 116, y: 12.3, a: 0, v: 0, fuel: 0.6, cond: 71, col: 2, how: "own", tax: m + 50000, mua: m + 9 * 1440 }];
    p.trafik = { ceza: [{ id: 1, ne: "cok", yer: 1, c: 1, arac: "Eski hatchback", kira: 0, m: m - 4000, tl: 427, son: m + 9000 }, { id: 2, ne: "hiz", yer: 0, c: 1, arac: "Eski hatchback", kira: 0, m: m - 90000, tl: 206, son: m - 60000, gec: 1 }], n: 2, f: {} };
  });
  assert.match(await open("galeri"), /Günlük araba[\s\S]*Araç muayenesi/);
  await look("a lot with an inspection", "galeri");
  await shut();
  await se(() => window.__se.phone("arac"));
  await page.waitForTimeout(300);
  assert.match(await page.textContent("#panel, .ph, body"), /Trafik cezaları[\s\S]*Pazar Meydanı/);
  await look("two letters from the road", "ceza");
  await page.locator('[data-ph^="cezaode:"]').first().tap();
  await page.waitForTimeout(200);
  assert.equal(await se(() => window.__se.world().player.trafik.ceza.length), 1);
  met += 2;

  // ---- a form at the headman's for whoever is old and has nothing ----
  await to(noon - 60, [98.5, 9.8]);
  await se(() => {
    const p = window.__se.world().player;
    p.bio.born = undefined;
    p.bio.age = 71;
    p.career.job = null;
    p.career.pension = 0;
    p.fin.bank = 300;
    p.money = 60;
  });
  assert.match(await open("muhtar"), /Altmış beş aylığı/);
  await look("a form at the headman's", "yas65", SMALL);
  await press("yas65");
  assert.ok(await se(() => window.__se.world().player.vefa.f.yasGel > 0));
  met++;

  await ctx.close();
  assert.deepEqual(errs, []);
  return { met, looked, problems, errors: errs };
}
