// Twelve who have read themselves somewhere, with a finger: run by bot.mjs and tour.mjs. Six mornings on which they come; every question there is, with its
// picture; a talk that turns into a question and a day in the diary; what their cards say; a cart, a proverb and a kiosk; two who talk to each other by the
// water; a stone on the map; a telephone with a voice in it. Then (`cakisChecks`) two things at one hour, and a notebook with fifteen sentences in it. The words
// and what comes of them are read by tests/edebiyat.test.ts and tests/cakisma.test.ts.
import assert from "node:assert/strict";
import { join } from "node:path";
import { CAKISMA } from "../../src/games/social-engine/world/people/cakisma.ts";
import { CONK } from "../../src/games/social-engine/world/people/conk.ts";
import { GOREVLER } from "../../src/games/social-engine/world/people/edebgorev.ts";
import { KARTLAR } from "../../src/games/social-engine/world/people/edebiyat.ts";
import { SIZES, audit } from "./phone.mjs";
import { life } from "./road.mjs";
import { misread } from "./worst.mjs";

const SMALL = [[320, 568], [667, 375]],
  DAY = 1440,
  HOME = [10.5, 5.5],
  KIM = Object.keys(KARTLAR);

/** A life to look at, and what is done to it for that. */
async function kur(browser, base, out) {
  const problems = [],
    n = { looked: 0, met: 0 };
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true }),
    { page, errs, se } = await life(ctx, base, true),
    look = async (label, picture = "", sizes = SIZES) => {
      await page.waitForTimeout(sizes === SMALL ? 40 : 220);
      for (const [width, height] of sizes) {
        await page.setViewportSize({ width, height });
        await page.waitForTimeout(sizes === SMALL ? 30 : 70);
        n.looked++;
        for (const b of [...(await se(audit)), ...(await se(misread))]) problems.push(`${label} at ${width}×${height}: ${b}`);
      }
      await page.setViewportSize({ width: 390, height: 844 });
      if (picture) await page.screenshot({ path: join(out, `edeb-${picture}.png`) });
    },
    shut = async () => {
      for (let i = 0; i < 4 && (await page.locator("#panel").isVisible()); i++) {
        await page.keyboard.press("Escape");
        await page.waitForTimeout(80);
      }
    },
    /** To another minute, standing somewhere, with nobody and nothing in the way; whoever is named stands where they are put. */
    to = async (m, at, edeb = {}, people = {}, more = {}) => {
      await se(() => {
        const w = window.__se.world();
        w.player.career.at = null;
        w.convo = w.fight = w.chase = null;
        if (document.querySelector("#panel .an") && !document.querySelector("#panel").hidden) window.__se.open("mesai");
      });
      await shut();
      await se(([m, at, edeb, people, more]) => {
        const w = window.__se.world(),
          p = w.player;
        w.tick = (m - 300) * 20 - 4;
        delete w.eco.lev;
        w.over = w.toast = w.chase = w.olay = w.soz = null;
        w.chats = [];
        w.weather = { kind: "clear", from: 0, to: 0 };
        for (const c of w.cats) Object.assign(c, { x: 60, y: 8, path: [], pi: 0 }); // none of them under a hand that is held out to somebody
        for (const n of w.npcs) Object.assign(n, { hidden: n.home, path: [], pi: 0, goal: null, tram: null, act: { type: "rest", until: m + 600 } });
        for (const [id, [x, y, act]] of Object.entries(people)) Object.assign(w.npcs.find((n) => n.id === id), { hidden: null, x, y, act: { type: "nobet", until: m + 600, ...act } });
        Object.assign(p, { held: null, sleepUntil: 0, seat: null, on: null, hunger: 20, energy: 95, money: 900, cold: 0, x: at[0], y: at[1], cars: [] });
        p.fin.bank = 9000;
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
        p.edeb = { ...p.edeb, g: {}, haber: [], ...structuredClone(edeb), f: { ...p.edeb?.f, sus: 1, ...(edeb.f ?? {}) } };
        Object.assign(p, structuredClone(more));
      }, [m, at, edeb, people, more]);
      await page.waitForFunction((m) => window.__se.minute() >= m, m, { timeout: 20000 });
    },
    scene = async (id, picture = id.replaceAll(":", "-"), sizes = SMALL, part = "edeb") => {
      const text = await se(([id, part]) => {
        const p = window.__se.world().player;
        p.career.at = { k: "dis", id: `${part}:${id}`, m: window.__se.minute(), what: part, step: 0, score: 1 };
        window.__se.open("mesai");
        return document.querySelector("#panel").textContent;
      }, [id, part]);
      assert.doesNotMatch(text, /[{}]|undefined|NaN/, `${id}: ${text.slice(0, 200)}`);
      assert.ok(text.length > 80, id);
      assert.ok(await page.locator("#panel .an-sahne").count(), `${id}: it has a picture`);
      await look(id, picture, sizes);
      n.met++;
      return text;
    };
  /** How it went; it is over. */
  const end = async () => {
    await ctx.close();
    assert.deepEqual([...new Set(problems)].slice(0, 12), [], "what stood wrong");
    assert.deepEqual(errs, []);
    return { ...n, problems, errors: errs };
  };
  return { page, se, look, shut, to, scene, end, n };
}
const noon = 63 * DAY + 12 * 60; // a Tuesday in June, nine weeks in

/** Six mornings, on each of which two of them come. */
async function gelsinler(page, se) {
  await se(() => {
    window.__se.world().player.edeb = { from: -60, k: {}, g: {}, haber: [], gece: 0, dinledi: -9, tekrar: -9, f: { sus: 1 } };
  });
  for (let d = 0; d < 6; d++) {
    await se((m) => {
      const w = window.__se.world();
      w.player.career.at = null;
      w.tick = (m - 300) * 20 - 4;
      w.player.hunger = 10;
      window.__sus();
    }, (56 + d) * DAY + 632);
    await page.waitForFunction((n) => window.__se.world().npcs.filter((q) => q.rg !== undefined).length >= n, (d + 1) * 2, { timeout: 15000 });
  }
}
export async function edebChecks(browser, base, out) {
  const { page, se, look, shut, to, scene, end, n } = await kur(browser, base, out);
  // ---- six mornings ----
  await gelsinler(page, se);
  assert.deepEqual((await se(() => window.__se.world().npcs.filter((n) => n.rg !== undefined).map((n) => n.id))).sort(), [...KIM].sort());
  await se(() => {
    const w = window.__se.world();
    for (const n of w.npcs) w.player.met[n.id] ??= { n: 1, day: 0, facts: 3, small: -1, news: -1 };
  });

  // ---- every question there is ----
  let first = 0;
  for (const [id, g] of Object.entries(GOREVLER)) for (const k of Object.keys(g.adim)) {
    await to(noon + (["nobet", "tas", "isik", "parti", "son"].includes(k) ? 11 * 60 : 7 * 60), HOME, { g: { [id]: { s: k, m: 0, n: 0, f: [] } } });
    await scene(`${id}:${k}`, undefined, first++ < 3 ? SIZES : SMALL);
  }
  // a third evening over a board when the matter is closed
  await to(noon + 8 * 60, HOME, { g: { pertan: { s: "ucuncu", m: 0, n: 2, f: [] }, rasit: { s: "son:itiraf", m: 0, n: 0, f: [] } } });
  await scene("pertan:ucuncu", "pertan-kapandi");

  // ---- somebody by the water has something to say: a mark, a call, a talk, a question, a Saturday in the diary ----
  await to(noon + 5 * 60 + 5, [32.4, 26.6], { g: { kihano: { s: "dev", m: 0, n: 0, f: [] } }, f: { sus: 0 } }, { kihano: [32.5, 25.6] });
  await page.waitForFunction(() => /Kihano Bey: "Dur!/.test(window.__se.world().toast?.text ?? ""), null, { timeout: 15000 });
  await look("he calls out", "cagri", SMALL);
  await page.waitForFunction(() => window.__se.target()?.id === "kihano", null, { timeout: 9000 });
  await page.locator("#prompt").tap();
  await page.waitForSelector("#talk:not([hidden])", { timeout: 5000 });
  await look("a talk with him", "laf");
  await page.locator("#talk button", { hasText: "Karşıda neye bakıyorsun?" }).tap();
  await page.waitForFunction(() => /rüzgâr santrali/.test(document.querySelector("#panel").textContent) && !document.querySelector("#panel").hidden, null, { timeout: 5000 });
  await page.waitForTimeout(200);
  await page.locator("#panel .an-yol [data-w^='yol:']").nth(1).tap();
  await page.waitForFunction(() => /07:30, iskele/.test(document.querySelector("#panel").textContent), null, { timeout: 5000 });
  await look("what has been agreed", "sefer-soz", SMALL);
  await shut();
  await se(() => window.__se.phone("ajanda"));
  await page.waitForTimeout(140);
  assert.match(await page.textContent("#panel"), /Karşı tepedeki dev/);
  await look("a giant, in the diary", "ajanda", SMALL);
  await shut();
  const sefer = await se(() => window.__se.world().player.edeb.g.kihano.m);
  // and on the Saturday, by the first ferry
  await to(sefer - 10, [25.5, 26.9], { g: { kihano: { s: "!sefer", m: sefer, n: 0, f: [] } } }, { kihano: [24.4, 27.6], sadik: [27.4, 27.6] });
  await page.waitForFunction(() => /Sefere çık/.test(document.querySelector("#prompt").textContent), null, { timeout: 9000 });
  await look("the pier on a Saturday", "iskele", SMALL);
  await page.locator("#prompt").tap();
  await page.waitForFunction(() => /düşman karşısında/i.test(document.querySelector("#panel").textContent), null, { timeout: 5000 });
  await shut();

  // ---- their cards ----
  await to(noon, HOME, {}, {});
  await se(() => {
    const w = window.__se.world();
    for (const [k, n] of w.npcs.filter((q) => q.rg !== undefined).entries()) {
      n.rel.player = 8 + k * 8;
      w.player.met[n.id].facts = 3;
    }
    window.__se.open("journal", "people");
  });
  await page.waitForTimeout(200);
  const cards = await page.textContent("#panel");
  for (const c of Object.values(KARTLAR)) assert.ok(cards.includes(`Esin: ${c.esin}`), c.esin);
  assert.match(cards, /yoldaş/);
  assert.match(cards, /sırdaş/);
  await look("twelve cards", "kartlar");
  await page.locator("#panel .item", { hasText: "Don Quijote" }).first().scrollIntoViewIfNeeded();
  await page.screenshot({ path: join(out, "edeb-kart.png") });
  await shut();

  // ---- a cart on the square, half a loaf, a proverb; and one day a kiosk ----
  await to(noon + 60, [35.6, 16.7], {}, { sadik: [34.5, 16.5, { type: "work", spot: "w.kofte" }] });
  await page.waitForTimeout(400);
  await page.screenshot({ path: join(out, "edeb-tezgah.png") });
  await page.waitForFunction(() => window.__se.target()?.id === "sadik", null, { timeout: 9000 });
  await page.locator("#prompt").tap();
  await page.waitForSelector("#talk:not([hidden])", { timeout: 5000 });
  await page.locator("#talk button", { hasText: "Ekmek arası köfte" }).tap();
  await page.waitForTimeout(200);
  await look("half a loaf", "kofte", SMALL);
  await to(noon + 60, [34.5, 19.4], { f: { bufe: 1 } }, { sadik: [34.5, 16.5, { type: "work", spot: "w.kofte" }] });
  await page.waitForTimeout(400);
  await page.screenshot({ path: join(out, "edeb-bufe.png") });
  assert.match(await se(() => JSON.stringify(window.__se.world().player.edeb.f)), /"bufe":1/);

  // ---- two of them, and whoever stands there ----
  await to(noon + 8 * 60, [61.07, 11.95], { f: { "iki:pertan|sahin": -1, "ikn:pertan|sahin": -1 } }, { pertan: [60.6, 11.2], sahin: [61.55, 11.2] });
  await page.waitForFunction(() => window.__se.world().chats.some((c) => c.iki !== undefined), null, { timeout: 15000 });
  // A street dog can be closer than the two speakers. Reproduce that competing prompt, then step up to Pertan.
  await se(() => {
    const s = window.__se, w = s.world(), dog = w.dogs.find((c) => c.id === "komur");
    Object.assign(dog, { x: w.player.x, y: w.player.y, act: "nap", path: [], pi: 0, until: s.minute() + 10 });
  });
  await page.waitForFunction(() => window.__se.target()?.id === "kopek:komur", null, { timeout: 9000 });
  await se(() => window.__se.goto(60.6, 11.2));
  await page.waitForFunction(() => window.__se.arrived(), null, { timeout: 9000 });
  await page.waitForTimeout(900);
  await page.screenshot({ path: join(out, "edeb-ikili.png") });
  await page.waitForFunction(() => ["pertan", "sahin"].includes(window.__se.target()?.id), null, { timeout: 9000 });
  await page.locator("#prompt").tap();
  await page.waitForSelector("#talk:not([hidden])", { timeout: 5000 });
  assert.match(await page.textContent("#talk"), /Bence sen haklısın/);
  await look("a word between two", "araya", SMALL);

  // ---- a stone, on the map ----
  await to(noon + 60, HOME, { g: { rasit: { s: "tas", m: 0, n: 0, f: [] } } });
  await se(() => window.__se.open("map"));
  await page.waitForTimeout(300);
  await look("the map", "harita", SMALL);
  await shut();
  assert.match(await se(() => { window.__se.open("svc:hayat"); return document.querySelector("#panel").textContent; }), /Edebiyat komşuları[\s\S]*Dokuzuncu taş/);
  await look("what there is of theirs", "hayat", SMALL);
  await shut();

  // ---- 97.7 on the telephone ----
  await to(noon + 11 * 60, HOME);
  await se(() => window.__se.phone("home"));
  await page.waitForTimeout(200);
  await page.locator("#panel [data-ph='app:radyo']").tap();
  await page.waitForFunction(() => /Gece Radyosu/.test(document.querySelector("#panel").textContent), null, { timeout: 5000 });
  await look("the radio", "radyo");
  await page.locator("#panel [data-svc='dinle']").tap();
  await page.waitForTimeout(250);
  const night = await se(() => [window.__se.world().player.edeb.gece, document.querySelector("#panel").textContent + document.querySelector("#toast").textContent + (window.__se.world().toast?.text ?? "")]);
  assert.equal(night[0], 1);
  assert.match(night[1], /Bir sokak varmış, kırk kapılı/);
  await look("the first night", "radyo-gece", SMALL);
  assert.equal(n.met, Object.values(GOREVLER).reduce((k, g) => k + Object.keys(g.adim).length, 1));
  return end();
}

/** Whose face it has, where that is not one of a few. */
const YUZ = { kira: "sukran", vapur: "elif", paca: "arif", saka: "faceless", pogaca: "songul", tabure: "ozan", safak: "kadir", cuval: "derya", persembe: "hasan", olmadi: "meltem", su: "halil", kaleci: "erkan", civi: "sukran", dursun: "faceless" };
export async function cakisChecks(browser, base, out) {
  const { page, se, look, shut, to, scene, end, n } = await kur(browser, base, out);
  await gelsinler(page, se);
  // ---- two things at one hour ----
  let first = 0;
  for (const q of CAKISMA) {
    await to(noon + 7 * 60, HOME, {}, {}, { gezi: { plan: { k: "sinema", id: "f1", m: noon + 9 * 60, who: "elif", st: "soz", adim: 0 }, gordu: {}, kitap: [], okudu: [], bilir: {}, paket: [], verdi: {}, f: {} } });
    const text = await scene(`${q.id}${YUZ[q.id] ? `:${YUZ[q.id]}` : ""}`, `cakis-${q.id}`, first++ < 3 ? SIZES : SMALL, "cakis");
    assert.ok(text.includes(q.ad), q.id);
  }
  // one of them answered, with what it leaves
  await to(noon + 7 * 60, HOME, {});
  await scene("su:halil", "cakis-su-cevap", SMALL, "cakis");
  await page.locator("#panel .an-yol [data-w^='yol:']").first().tap();
  await page.waitForFunction(() => /İki bardak su/.test(document.querySelector("#panel").textContent), null, { timeout: 5000 });
  await look("what came of it", "cakis-su-sonra", SMALL);
  n.met--; // the same scene again
  await shut();

  // ---- a notebook: asked for, bought ----
  await to(noon + 60, [19.5, 11.3], {}, { nurettin: [18.5, 10.6] });
  await se(() => {
    const w = window.__se.world(),
      q = w.npcs.find((n) => n.id === "nurettin");
    q.rel.player = 20;
    w.player.met.nurettin = { n: 2, day: 0, facts: 0, small: -1, news: -1 };
  });
  await page.waitForFunction(() => window.__se.target()?.id === "nurettin", null, { timeout: 9000 });
  await page.locator("#prompt").tap();
  await page.waitForSelector("#talk:not([hidden])", { timeout: 5000 });
  await page.locator("#talk button", { hasText: "Boş bir defter var mı?" }).tap();
  await page.waitForFunction(() => /Buna cönk derler/.test(document.querySelector("#talk").textContent), null, { timeout: 5000 });
  await look("a notebook that opens upwards", "conk-al", SMALL);
  await shut();
  // ---- fifteen sentences, each on paper of its own, in its own language ----
  for (const q of CONK) {
    await to(noon + 7 * 60, HOME, { conk: { m: 0, l: [], gor: {}, son: -1 } });
    const text = await scene(`conk:${q.id}`, `conk-${q.id}`, ["merdiven", "camur"].includes(q.id) ? SIZES : SMALL, "cakis");
    assert.ok(text.includes(q.eser), q.id);
    const soz = await se(() => {
      const b = document.querySelector("#panel blockquote");
      return [b.lang, b.childNodes[0].textContent, getComputedStyle(b).whiteSpace];
    });
    assert.deepEqual(soz, [q.dil, q.soz, "pre-line"], q.id);
  }
  // one is copied out
  await page.locator("#panel .an-yol [data-w^='yol:']").first().tap();
  await page.waitForFunction(() => /Yazdın\. Kalem ses çıkardı/.test(document.querySelector("#panel").textContent), null, { timeout: 5000 });
  await look("copied out", "conk-yazdi", SMALL);
  await shut();
  // ---- the notebook itself, empty, begun and full ----
  for (const [k, l] of [["bos", []], ["yarim", CONK.slice(0, 4)], ["dolu", CONK]]) {
    await to(noon + 7 * 60, HOME, { conk: { m: 0, l: l.map((q) => q.id), gor: {}, son: -1 } });
    await se(() => window.__se.open("svc:hayat"));
    await page.locator("#panel [data-svc='go:conk']").tap();
    await page.waitForFunction((k) => new RegExp(`${k}/15`).test(document.querySelector("#panel").textContent), l.length, { timeout: 5000 });
    await look(`the notebook, ${k}`, `conk-${k}`);
    if (l.length) {
      await page.locator("#panel [data-svc='ac']").tap();
      await page.waitForFunction(() => /Rastgele açtın/.test(document.querySelector("#panel").textContent), null, { timeout: 5000 });
    }
    await shut();
  }
  assert.equal(n.met, CAKISMA.length + CONK.length);
  return end();
}
