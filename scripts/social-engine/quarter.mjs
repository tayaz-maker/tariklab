// The life of the quarter, done with a finger: run by bot.mjs and tour.mjs. A cat on the mat and the flat with it in, every evening of six rooms and of
// one's own, a campaign from the paper in the window to the chalk on the blackboard, the desk with the seal on it, five people round a table, three chairs
// on a pavement, four things said without a word, a line in a margin, and the shelf with everything on it; on the smallest screens. The words themselves
// are read by tests/quarter.test.ts.
import assert from "node:assert/strict";
import { join } from "node:path";
import { HALLER } from "../../src/games/social-engine/world/people/pet.ts";
import { KENDI, KULUPLER, KUR } from "../../src/games/social-engine/world/play/club.ts";
import { KAMPANYA, MUHUR, SOZLER } from "../../src/games/social-engine/world/street/vote.ts";
import { ANLAR, MUZIK, SOFRA, TEMA } from "../../src/games/social-engine/world/family/party.ts";
import { HARITA, ROZETLER, TAKIMLAR } from "../../src/games/social-engine/world/play/shelf.ts";
import { SIZES, audit } from "./phone.mjs";
import { life } from "./road.mjs";
import { misread } from "./worst.mjs";

const SMALL = [[320, 568], [667, 375]],
  DAY = 1440;

export async function quarterChecks(browser, base, out) {
  const report = {},
    problems = [];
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
      if (picture) await page.screenshot({ path: join(out, `quarter-${picture}.png`) });
    },
    shut = async () => {
      for (let i = 0; i < 4 && (await page.locator("#panel").isVisible()); i++) {
        await page.keyboard.press("Escape");
        await page.waitForTimeout(80);
      }
    },
    /** To another minute, standing somewhere, with nobody in the way. */
    to = async (m, at, mah = {}, more = {}) => {
      await se(() => {
        const w = window.__se.world();
        w.player.career.at = null;
        w.convo = w.fight = w.chase = null;
        if (document.querySelector("#panel .an") && !document.querySelector("#panel").hidden) window.__se.open("mesai");
      });
      await shut();
      await se(([m, at, mah, more, all]) => {
        const w = window.__se.world(),
          p = w.player;
        w.tick = (m - 300) * 20 - 4;
        delete w.eco.lev;
        w.over = null;
        w.toast = null;
        w.weather = { kind: "clear", from: 0, to: 0 };
        Object.assign(p, { held: null, sleepUntil: 0, seat: null, on: null, hunger: 10, energy: 90, money: 4000, x: at[0], y: at[1] });
        Object.assign(p.rent, { owed: 0, due: m + 90000 });
        window.__sus();
        p.service.st = "yapti";
        const d = Math.floor(m / 1440);
        p.mah = { okus: {}, kedi: null, kulup: {}, kur: null, secim: null, muhur: null, rozet: all, parca: {}, harita: 0, kiyi: -99, parti: null, tarz: null, hal: {}, next: 0, f: { raf: 1, tarz: d, zarf: d }, ...mah };
        Object.assign(p, more);
      }, [m, at, mah, more, FULL]);
      // the minute that was set, not one more than whatever is read after it: something may come up in it and hold the clock
      await page.waitForFunction((m) => window.__se.minute() >= m, m, { timeout: 20000 });
    },
    noon = (d) => d * DAY + 12 * 60,
    /** What has come up, put there by hand and looked at. */
    scene = async (id, what, picture = "") => {
      const text = await se(([id, what]) => {
        window.__se.world().player.career.at = { k: "mah", id, m: window.__se.minute(), what, step: 0 };
        window.__se.open("mesai");
        return document.querySelector("#panel").textContent;
      }, [id, what]);
      assert.doesNotMatch(text, /[{}]|undefined|NaN/, `${id} ${what}: ${text.slice(0, 200)}`);
      assert.ok(text.length > 60, `${id} ${what}`);
      await look(id, picture, SMALL);
      met++;
    },
    counter = async (id) => {
      await se((a) => window.__se.open(`svc:${a}`), id);
      await page.waitForTimeout(120);
      const t = await page.textContent("#panel");
      assert.doesNotMatch(t, /[{}]|undefined|NaN/, id);
      return t;
    },
    toast = () => se(() => window.__se.world().toast?.text ?? "");

  // ---- a cat: on the mat, in the flat, in everything it gets up to, and its page ----
  const cat = await se(() => window.__se.world().cats[1].id),
    kedi = (m, more = {}) => ({ id: cat, m: m - 90 * DAY, yas: 900, sev: 62, iyi: 81, ac: 20, kum: 44, mama: 6, tur: "iyi", oyun: 0, asi: 30, had: {}, next: 1e12, ...more });
  await to(noon(60) + 7 * 60, [24.5, 20.5]);
  assert.match(await counter("kedi"), /Sahiplenilmez/);
  await scene(`geldi:${cat}`, "geldi", "paspas");
  await page.locator("#panel [data-w^='yol:']").first().tap();
  await page.waitForTimeout(150);
  await page.locator("#panel [data-w='kapat']").tap();
  await page.waitForTimeout(150);
  assert.equal(await se(() => window.__se.world().player.mah.kedi?.id), cat, "it lives here now");
  await to(noon(61) + 8 * 60, [24.5, 20.5], { kedi: kedi(noon(61)) });
  for (const t of HALLER) await scene(`hal:${t.id}`, t.id, ["klavye", "kus", "pencere"].includes(t.id) ? `kedi-${t.id}` : "");
  await scene("veda:", "veda", "veda");
  await se(() => (window.__se.world().player.career.at = null));
  await shut();
  assert.match(await counter("kedi"), /Kum/);
  await look("the cat's page", "kedi");
  await page.locator('#panel [data-svc="kum"]').tap();
  await page.waitForTimeout(120);
  assert.equal(await se(() => window.__se.world().player.mah.kedi.kum), 4);
  // ---- it is drawn in the room, not in the street ----
  await shut();
  await se(() => {
    const w = window.__se.world(),
      p = w.player,
      c = w.cats[1];
    Object.assign(p, { x: 10.5, y: 5.5 });
    Object.assign(c, { x: 11.6, y: 5.6, path: [], pi: 0, act: "sit", until: 1e12 });
  });
  await page.waitForTimeout(700);
  await page.screenshot({ path: join(out, "quarter-evde.png") });
  assert.equal(await se(() => window.__se.target()?.kind), "cat");

  // ---- the rooms: every evening of every one of them, joining with a finger, the hour under one's hand ----
  await to(noon(62), [24.5, 20.5]);
  await counter("kulup");
  await look("the rooms", "kulupler");
  for (const id of ["kitap", "tavla", "olta"]) {
    await page.locator(`#panel [data-svc="gir:${id}"]`).tap();
    await page.waitForTimeout(120);
  }
  assert.equal(await se(() => Object.keys(window.__se.world().player.mah.kulup).length), 3);
  await look("three of them", "uye", SMALL);
  for (const k of KULUPLER) {
    await se((id) => (window.__se.world().player.mah.kulup[id] ??= { m: 0, n: 13, kaci: 0, bag: 50, son: -1, had: [] }), k.id);
    for (const [i, t] of k.sahne.entries()) await scene(`kulup:${k.id}`, t.id, i ? "" : `oda-${k.id}`);
  }
  await se((id) => (window.__se.world().player.mah.kur = { id, m: 0, uye: ["zeki", "hatice", "ferhat"], n: 3, bag: 30, son: -1, had: [] }), KUR[3].id);
  for (const [i, t] of KENDI.entries()) await scene("kur:", t.id, i ? "" : "oda-kur");
  await se(() => (window.__se.world().player.career.at = null));
  await shut();
  // a Wednesday, at the bookseller's back door
  const wed = 64 - ((64 + 1 - 2 + 7) % 7) + 7;
  await to(wed * DAY + 19 * 60 + 50, [17.5, 10.5], { kulup: { kitap: { m: 0, n: 2, kaci: 0, bag: 20, son: -1, had: [] } } });
  await page.waitForTimeout(200);
  assert.equal(await se(() => window.__se.target()?.label), "Toplantıya gir · Yarım Kalanlar Kitap Kulübü");
  await look("the door of a room", "kapi", SMALL);
  await page.locator("#prompt").tap();
  await page.waitForFunction(() => window.__se.world().player.career.at?.k === "mah" && !document.querySelector("#panel").hidden, null, { timeout: 20000 });
  await page.locator("#panel [data-w^='yol:']").last().tap();
  await page.waitForTimeout(ROLL);
  await page.locator("#panel [data-w='kapat']").tap();
  await page.waitForFunction(() => window.__se.world().player.held === "kulup", null, { timeout: 20000 });
  await look("time goes by in it", "gecer", SMALL);
  await page.waitForFunction(() => !window.__se.world().player.held, null, { timeout: 60000 });
  assert.equal(await se(() => window.__se.world().player.mah.kulup.kitap.n), 3);

  // ---- the seal: the paper in the window, standing, three promises, every evening of a campaign, the box, the chalk, the desk ----
  await to(noon(700), [24.5, 20.5], { secim: { y: 2019, st: 1, ben: "", soz: [], oy: 0, rakip: "necdet", had: [], next: 0 } });
  await se(() => {
    const w = window.__se.world(),
      p = w.player;
    p.bio.age = 41;
    p.stats.itibar = 61;
    w.npcs.forEach((n) => (n.rel.player = 22));
  });
  await counter("secim");
  await look("who stands", "aday");
  await page.locator('#panel [data-svc="aday"]').tap();
  await page.waitForTimeout(150);
  for (const s of SOZLER.slice(0, 3)) {
    await page.locator(`#panel [data-svc="soz:${s.id}"]`).tap();
    await page.waitForTimeout(100);
  }
  assert.equal(await se(() => window.__se.world().player.mah.secim.soz.length), 3);
  await look("three promises", "sozler");
  for (const t of KAMPANYA) await scene(`kampanya:${t.id}`, t.id, t.id === "kapi" ? "kampanya" : "");
  await scene("sandik:", "sandik", "sandik");
  await se(() => Object.assign(window.__se.world().player.mah.secim, { st: 3, oy: 57.2, kazanan: "sen" }));
  await scene("sayim:", "sayim", "sayim");
  await page.locator("#panel [data-w^='yol:']").first().tap();
  await page.waitForTimeout(150);
  await page.locator("#panel [data-w='kapat']").tap();
  await page.waitForTimeout(150);
  assert.equal(await se(() => window.__se.world().player.mah.muhur?.soz.length), 3, "the seal is one's own");
  for (const t of MUHUR) await scene(`muhur:${t.id}`, t.id, t.id === "gece" ? "muhur" : "");
  await scene("hesap:", "hesap");
  await se(() => (window.__se.world().player.career.at = null));
  await shut();
  await counter("secim");
  await look("the desk's page", "muhtar");
  await page.locator('#panel [data-svc^="kos:"]').first().tap();
  await page.waitForTimeout(150);
  assert.match(await page.textContent("#panel"), /kapı/);
  await shut();

  // ---- people round a table ----
  await to(noon(110), [24.5, 20.5]);
  await counter("parti");
  await look("whom to ask", "davetli");
  for (let i = 0; i < 5; i++) {
    await page.locator('#panel [data-svc^="kim:"]').nth(i).tap();
    await page.waitForTimeout(80);
  }
  await page.locator('#panel [data-svc="sofra:ismarlama"]').tap();
  await page.waitForTimeout(80);
  await page.locator('#panel [data-svc="muzik:hoparlor"]').tap();
  await page.waitForTimeout(80);
  await page.locator('#panel [data-svc="gun:0"]').tap();
  await page.waitForTimeout(150);
  assert.ok(await se(() => window.__se.world().player.mah.parti.m > 0));
  await look("they have said yes", "haber", SMALL);
  for (const [, , , , soz] of [...SOFRA, ...MUZIK]) assert.ok(soz);
  for (const t of ANLAR) await scene(`parti:${t.id}`, t.id, ["dans", "elektrik", "sessiz", "polis"].includes(t.id) ? `parti-${t.id}` : "");
  await se(() => (window.__se.world().player.career.at = null));
  await shut();
  // ---- three chairs ----
  for (const t of TEMA) await scene(`tarz:${t.id}`, t.id, t.id === "yagmur" ? "tarz" : "");
  await page.locator("#panel [data-w^='yol:']").first().tap();
  await page.waitForTimeout(150);
  await look("what the three of them say", "juri", SMALL);
  await page.locator("#panel [data-w='kapat']").tap();
  await page.waitForTimeout(120);

  // ---- without a word ----
  await to(noon(115), [24.5, 20.5]);
  await se(() => {
    const w = window.__se.world(),
      n = w.npcs.find((x) => x.id === "zeki");
    n.rel.player = 70;
    w.npcs.forEach((x) => x !== n && (x.hidden = "away"));
    Object.assign(n, { hidden: null, x: 25.6, y: 20.5, path: [], pi: 0, goal: null, act: { type: "idle", until: window.__se.minute() + 600 } });
    window.__se.talk("zeki");
  });
  await page.waitForTimeout(300);
  await look("a talk with four small buttons", "hareket");
  for (const id of ["salla", "alkis", "dans", "saril"]) {
    await page.locator(`#talk-hal [data-opt="hal:${id}"]`).tap();
    await page.waitForTimeout(120);
  }
  assert.equal(await page.locator("#talk-hal .did").count(), 4);
  await look("all four of them said", "", SMALL);
  await se(() => (window.__se.world().convo = null));

  // ---- a line in a margin, and what the sea gives back ----
  await to(noon(118), [HARITA[0].at[0] + 0.5, HARITA[0].at[1] + 0.5], { harita: 1 });
  await se(() => {
    // nobody who happens to come by is in the way of it
    const w = window.__se.world();
    w.npcs.forEach((x) => (x.hidden = "away"));
    w.cats.forEach((c) => Object.assign(c, { x: 60, y: 8, path: [], pi: 0 }));
  });
  await page.waitForTimeout(200);
  assert.equal(await se(() => window.__se.target()?.id), "not");
  await look("here is what the line means", "not", SMALL);
  await page.locator("#prompt").tap();
  await page.waitForTimeout(200);
  assert.match(await toast(), /muşamba/);
  await to(noon(119), [36.5, 25.6], { f: { raf: 1, yagdi: 119, tarz: 119, zarf: 119 } });
  await se(() => {
    const w = window.__se.world();
    w.npcs.forEach((x) => (x.hidden = "away"));
    w.cats.forEach((c) => Object.assign(c, { x: 60, y: 8, path: [], pi: 0 }));
  });
  await page.waitForTimeout(200);
  assert.equal(await se(() => window.__se.target()?.id), "kiyi");
  await look("after rain", "kiyi", SMALL);
  await page.locator("#prompt").tap();
  await page.waitForTimeout(200);
  assert.ok((await toast()).length > 10);

  // ---- the shelf: empty, full, and what each thing on it says ----
  await to(noon(120), [24.5, 20.5], { rozet: {} });
  await se(() => (window.__se.world().player.mah.rozet = {}));
  await se(() => window.__se.open("journal", "raf"));
  await look("an empty shelf", "raf-bos");
  await page.locator("[data-raf='rozet:kar']").tap();
  await page.waitForTimeout(80);
  assert.match(await page.textContent(".raf-say"), /Kar yağarken/);
  await se(([r, t]) => {
    const q = window.__se.world().player.mah;
    for (const id of r) q.rozet[id] = window.__se.minute() - 1440;
    for (const id of t) q.parca[id] = 255;
    q.parca.cam = 0b10110101;
    q.harita = 5;
    window.__se.open("journal", "raf");
  }, [ROZETLER.map(([id]) => id).filter((_, i) => i % 5 !== 3), TAKIMLAR.map((t) => t.id)]);
  await look("a full one", "raf");
  for (const what of ["rozet:balik", "parca:plak:6", "parca:cam:1", "parca:kart:4"]) {
    await page.locator(`[data-raf='${what}']`).tap();
    await page.waitForTimeout(60);
    await look(`the shelf: ${what}`, "", SMALL);
  }
  await page.setViewportSize({ width: 390, height: 1500 });
  await page.waitForTimeout(150);
  await page.screenshot({ path: join(out, "quarter-raf-uzun.png") });
  await page.setViewportSize({ width: 390, height: 844 });
  // ---- the box at the bookseller's ----
  await to(noon(122), [17.5, 9.5]);
  await counter("sahaf");
  await page.locator('#panel [data-svc="kutu"]').tap();
  await page.waitForTimeout(150);
  assert.ok(await se(() => window.__se.world().player.mah.f.kutu !== undefined));
  await look("the box has been gone through", "kutu", SMALL);
  await shut();
  report.met = met;
  await ctx.close();
  return { ...report, looked, problems, errors: errs };
}
/** Nothing new to be put on the shelf while something else is looked at. */
const FULL = Object.fromEntries(ROZETLER.map(([id]) => [id, 1]));
/** A die takes this long to come to rest. */
const ROLL = 1100;
