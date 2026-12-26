// What one owes to others and what others owe to one, with a finger: run by bot.mjs and tour.mjs. Every question there is, with its picture; a counter at the
// bank where somebody signs, a drawer in a furniture shop with a notebook in it, an afternoon that goes on for three cups; a form at the headman's, a visit, a
// child at the door; a sheet of paper; the diary and the pages on which it all stands. The words and the sums are read by tests/vefa.test.ts.
import assert from "node:assert/strict";
import { join } from "node:path";
import { BAKIM_EV, BAKIM_UZAK, GORUCU, KEFIL_SOR, SENET_GUN, YASLAR, YUVA_AN } from "../../src/games/social-engine/world/family/vefa.ts";
import { SIZES, audit } from "./phone.mjs";
import { life } from "./road.mjs";
import { misread } from "./worst.mjs";

const SMALL = [[320, 568], [667, 375]],
  DAY = 1440,
  HOME = [10.5, 5.5],
  STREET = [30.5, 18.5];

export async function vefaChecks(browser, base, out) {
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
      if (picture) await page.screenshot({ path: join(out, `vefa-${picture}.png`) });
    },
    shut = async () => {
      for (let i = 0; i < 4 && (await page.locator("#panel").isVisible()); i++) {
        await page.keyboard.press("Escape");
        await page.waitForTimeout(80);
      }
    },
    /** To another minute, standing somewhere, with nobody and nothing in the way. */
    to = async (m, at, vefa = {}, more = {}) => {
      await se(() => {
        const w = window.__se.world();
        w.player.career.at = null;
        w.convo = w.fight = w.chase = null;
        if (document.querySelector("#panel .an") && !document.querySelector("#panel").hidden) window.__se.open("mesai");
      });
      await shut();
      await se(([m, at, vefa, more]) => {
        const w = window.__se.world(),
          p = w.player;
        w.tick = (m - 300) * 20 - 4;
        delete w.eco.lev;
        w.over = w.toast = w.chase = w.olay = null;
        w.weather = { kind: "clear", from: 0, to: 0 };
        for (const n of w.npcs) Object.assign(n, { hidden: n.home, path: [], pi: 0, goal: null, tram: null });
        Object.assign(p, { held: null, sleepUntil: 0, seat: null, on: null, hunger: 20, energy: 95, money: 900, cold: 0, x: at[0], y: at[1], cars: [] });
        p.fin.bank = 9000;
        p.fin.loan = p.fin.icra = null;
        Object.assign(p.stats, { saglik: 90, moral: 60, guc: 50, itibar: 55 });
        Object.assign(p.rent, { owed: 0, due: m + 90000 });
        p.law.heat = 0;
        p.body.alkol = 0;
        window.__sus();
        if (p.bills) Object.assign(p.bills, { due: [], cut: {} });
        p.service.st = "yapti";
        p.done.adim = 1;
        p.done.restDay = Math.floor(m / 1440);
        p.closet.kir = 0;
        p.phone.gig = null;
        const mum = p.family.kin.find((q) => q.id === "anne");
        Object.assign(mum, { alive: true, yok: undefined, age: 74 - Math.floor(m / 1440 / 365), sag: 60, rel: 60 });
        p.vefa = { sira: [], kefil: null, kefilim: null, senet: [], cay: null, bakim: null, yuva: null, kagit: null, f: { sus: 1 }, ...structuredClone(vefa) };
        Object.assign(p, structuredClone(more));
      }, [m, at, vefa, more]);
      await page.waitForFunction((m) => window.__se.minute() >= m, m, { timeout: 20000 });
    },
    scene = async (id, picture = id.replaceAll(":", "-"), sizes = SMALL) => {
      const text = await se((id) => {
        const p = window.__se.world().player;
        p.career.at = { k: "dis", id: `vefa:${id}`, m: window.__se.minute(), what: "vefa", step: 0, score: 1 };
        window.__se.open("mesai");
        return document.querySelector("#panel").textContent;
      }, id);
      assert.doesNotMatch(text, /[{}]|undefined|NaN/, `${id}: ${text.slice(0, 200)}`);
      assert.ok(text.length > 60, id);
      assert.ok(await page.locator("#panel .an-sahne").count(), `${id}: it has a picture`);
      await look(id, picture, sizes);
      met++;
    },
    page_ = async (id) => {
      await se((a) => window.__se.open(`svc:${a}`), id);
      await page.waitForTimeout(140);
      const t = await page.textContent("#panel");
      assert.doesNotMatch(t, /[{}]|undefined|NaN/, id);
      return t;
    },
    press = async (id) => {
      await page.locator(`#panel [data-svc="${id}"]`).first().tap();
      await page.waitForTimeout(130);
    },
    noon = 400 * DAY + 12 * 60, // a Thursday in the spring of the second year
    loan = { kefil: { id: "elif", sum: 3200, ay: 291, kalan: 9, next: noon + 9 * DAY, gec: 1 } },
    note = (k = "Köşe takımı") => ({ senet: [{ id: 1, k: "kose", ad: k, ay: 118, kalan: 4, next: noon + 3 * DAY, gec: 0 }] }),
    care = (how) => ({ bakim: { id: "anne", how, m: noon - 60 * DAY, next: 1e12, had: [] } }),
    child = (st) => ({ yuva: { st, next: noon + 9 * DAY, n: 411, c: "Masal", yas: 6 } });

  // ---- every question there is ----
  for (let i = 0; i < KEFIL_SOR.length; i++) {
    await to(noon, HOME);
    await scene(`kefil:elif:${i}`);
  }
  await to(noon, HOME, loan);
  await scene("gec");
  for (let i = 0; i < SENET_GUN.length; i++) {
    await to(noon, HOME, note());
    await scene(`senet:1:${i}`);
  }
  for (const k of Object.keys(GORUCU)) {
    await to(noon, k === "davet" ? STREET : [110.5, 23.5]);
    await scene(`cay:${k}:cansu:muzeyyen`);
  }
  await to(noon, HOME, care(""));
  await scene("dustu");
  for (const s of [...BAKIM_EV.map((q) => [q.id, "ev"]), ...BAKIM_UZAK.map((q) => [q.id, q.need])]) {
    await to(s[0] === "gece" ? noon + 15 * 60 : noon, HOME, care(s[1]));
    await scene(`bakim:${s[0]}`);
  }
  for (const [i, k] of Object.keys(YUVA_AN).entries()) {
    await to(noon, HOME, child(Math.min(6, i + 1)));
    await scene(`yuva:${k}`);
  }
  for (const age of Object.keys(YASLAR)) {
    await to(noon, STREET);
    await scene(`yas:${age}`);
  }
  await to(noon, STREET);
  await scene("lise:38");

  // ---- the bank: whoever could sign, how likely it is, and that it changes what one is lent ----
  const work = 399 * DAY + 11 * 60;
  await to(work, [71, 11]);
  await se(() => {
    const w = window.__se.world();
    for (const [id, r] of [["cemil", 96], ["nuri", 60], ["elif", 55]]) w.npcs.find((n) => n.id === id).rel.player = r;
    w.player.fin.sicil = 60;
  });
  assert.match(await page_("banka"), /Kefil[\s\S]*Cemil/);
  await look("the bank, for a second name", "banka", SMALL);
  await se(() => {
    window.__se.world().player.stats.itibar = 100;
  });
  await page_("banka");
  await press("kefil:cemil");
  await look("whatever has been said to it", "kefil-cevap", SMALL);

  // ---- the furniture shop: a notebook, a signature, a thing on its way ----
  await to(work, STREET, {}, {});
  await se(() => {
    const p = window.__se.world().player;
    p.money = 20;
    p.fin.bank = 60;
    p.house.orders = [];
  });
  assert.match(await page_("mobilya"), /Senetle · altı ay/);
  await look("six notes", "mobilya", SMALL);
  await page.locator("#panel [data-svc^='senet:']:not([aria-disabled='true']):not([disabled])").first().tap();
  await page.waitForTimeout(160);
  assert.deepEqual(await se(() => [window.__se.world().player.vefa.senet.length, window.__se.world().player.house.orders.length, window.__se.world().player.money]), [1, 1, 20]);
  await look("signed six times", "mobilya-imza", SMALL);
  await shut();
  await se(() => window.__se.phone("ajanda"));
  await page.waitForTimeout(140);
  assert.match(await page.textContent("#panel"), /Senet günü/);
  await look("the day of a note, in the diary", "", SMALL);

  // ---- an afternoon, from the first glass to a number ----
  await to(noon, [110.5, 23.5], { cay: { id: "cansu", by: "muzeyyen", m: noon } });
  await se(() => {
    window.__se.world().player.phone.who = ["nuri"];
    window.__se.world().player.career.at = { k: "dis", id: "vefa:cay:cay:cansu:muzeyyen", m: window.__se.minute(), what: "vefa", step: 0, score: 1 };
    window.__se.open("mesai");
  });
  for (let i = 0; i < 3; i++) {
    await page.waitForSelector("#panel .an-yol [data-w^='yol:']", { timeout: 8000 });
    await page.waitForTimeout(160);
    await page.locator("#panel .an-yol [data-w^='yol:']").nth(i === 2 ? 1 : 0).tap();
    await page.waitForTimeout(240);
    if (await page.locator("#panel [data-w='kapat']").count()) await page.locator("#panel [data-w='kapat']").tap();
    await page.waitForTimeout(240);
  }
  assert.ok(await se(() => window.__se.world().player.phone.who.includes("cansu") && window.__se.world().player.vefa.cay === null));

  // ---- the headman's desk: a form of fourteen pages, and a sheet of one's own ----
  await to(work, STREET, {}, {});
  await se(() => {
    const w = window.__se.world(),
      p = w.player;
    p.bio.age = 33;
    p.law.sabika = 0;
    p.love = { ...p.love, stage: 0, who: null, kids: [] };
  });
  assert.match(await page_("muhtar"), /Koruyucu aile[\s\S]*Vasiyet/);
  await look("a form and a sheet of paper", "muhtar", SMALL);
  await press("yuva");
  assert.equal(await se(() => window.__se.world().player.vefa.yuva?.st), 1);
  await press("vasiyet:yaz");
  assert.ok(await se(() => !!window.__se.world().player.vefa.kagit));
  await press("vasiyet:soz:1");
  assert.equal(await se(() => window.__se.world().player.vefa.kagit.soz), 1);
  await look("the last line, chosen", "vasiyet", SMALL);

  // ---- a child who has come: on the family's page, like everybody's ----
  await to(noon, HOME, child(5));
  await se(() => {
    window.__se.world().player.career.at = { k: "dis", id: "vefa:yuva:geldi", m: window.__se.minute(), what: "vefa", step: 0, score: 1 };
    window.__se.open("mesai");
  });
  await page.waitForSelector("#panel .an-yol [data-w^='yol:']", { timeout: 8000 });
  await page.waitForTimeout(160);
  await page.locator("#panel .an-yol [data-w^='yol:']").first().tap();
  await page.waitForTimeout(240);
  await shut();
  assert.equal(await se(() => window.__se.world().player.love.kids.at(-1)?.name), "Masal");
  assert.match(await page_("hayat"), /Masal/);
  await look("one more at the table", "aile", SMALL);

  // ---- and everything at once on the page of oneself ----
  await to(noon, HOME, { ...loan, ...note("Yatak odası takımı"), ...care("ev"), ...child(3), kefilim: { id: "cemil", m: noon }, kagit: { m: noon, ev: "esit", can: "", soz: 0 }, cay: { id: "cansu", by: "muzeyyen", m: noon + 4 * DAY } });
  assert.match(await page_("hayat"), /Verilen sözler[\s\S]*Kefilsin[\s\S]*Senet[\s\S]*Annen[\s\S]*Vasiyet/);
  await look("all that is owed", "hepsi", SMALL);
  await shut();
  assert.equal(met, KEFIL_SOR.length + 1 + SENET_GUN.length + Object.keys(GORUCU).length + 1 + BAKIM_EV.length + BAKIM_UZAK.length + Object.keys(YUVA_AN).length + Object.keys(YASLAR).length + 1);
  await ctx.close();
  assert.deepEqual([...new Set(problems)].slice(0, 12), [], "what stood wrong");
  assert.deepEqual(errs, []);
  return { met, looked, problems, errors: errs };
}
