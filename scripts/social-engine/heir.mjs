// The neighbours' own years, the end of a long life and the next one, met the way a hand meets them: run by bot.mjs and tour.mjs. Everything
// that is said when somebody is carried down the stairs, drives off with a van, signs a book or moves in behind the same bell, laid out on the
// smallest screens; the last season; the page a life ends on and who could go on; the notary's table with too much on it and with nothing;
// the first morning of whoever has the keys now, in the same street; and the keys handed over while there is still somebody to hand them over.
import assert from "node:assert/strict";
import { join } from "node:path";
import { makeKid } from "../../src/games/social-engine/sim/family/child.ts";
import { COMING, FAREWELL, LEAVING, WED, WIDOW } from "../../src/games/social-engine/world/people/comers.ts";
import { HOUSE, LOSS, SEASON } from "../../src/games/social-engine/world/family/heir.ts";
import { SIZES, audit } from "./phone.mjs";
import { life } from "./road.mjs";
import { misread } from "./worst.mjs";

const SMALL = [[320, 568], [667, 375]];

export async function heirChecks(browser, base, out) {
  const report = {},
    problems = [];
  let looked = 0;
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true }),
    { page, errs, se } = await life(ctx, base, true),
    look = async (label, picture = "", sizes = SIZES) => {
      await page.waitForTimeout(sizes === SMALL ? 40 : 240);
      for (const [width, height] of sizes) {
        await page.setViewportSize({ width, height });
        await page.waitForTimeout(sizes === SMALL ? 30 : 60);
        looked++;
        for (const b of [...(await se(audit)), ...(await se(misread))]) problems.push(`${label} at ${width}×${height}: ${b}`);
      }
      await page.setViewportSize({ width: 390, height: 844 });
      if (picture) await page.screenshot({ path: join(out, `heir-${picture}.png`) });
    },
    shut = async () => {
      for (let i = 0; i < 8 && (await page.locator("#talk").isVisible()); i++) {
        await page.locator("#talk-opts button").last().tap({ timeout: 2000 }).catch(() => {});
        await page.waitForTimeout(150);
      }
      for (let i = 0; i < 4 && (await page.locator("#panel").isVisible()); i++) {
        await page.keyboard.press("Escape");
        await page.waitForTimeout(80);
      }
    },
    me = () => se(() => structuredClone(window.__se.world().player)),
    raise = (id, what, more = {}) => se(([id, what, more]) => {
      const w = window.__se.world();
      Object.assign((w.folk ??= { y: 2017, plan: [], pairs: {}, log: [] }), more);
      w.player.career.at = { k: "aile", id, m: window.__se.minute(), what, step: 0 };
      window.__se.open("mesai");
    }, [id, what, more]),
    /** A button of these pages. */
    press = async (code) => {
      const b = page.locator(`#panel [data-heir="${code}"]`).first();
      await b.scrollIntoViewIfNeeded();
      await b.tap();
      await page.waitForTimeout(150);
    };
  await se(() => {
    const p = window.__se.world().player;
    Object.assign(p.done, { zaman: 1 });
    p.phone.plan = 1e9;
    p.opening = undefined;
    p.fin.bank = 60000;
    p.family.next = 1e9;
    p.bio.age = 58;
    p.service.st = "yapti";
  });

  // ---- the street's own years, on the smallest screens ----
  const long = "Müzeyyen Teyze bu sabah vapura iki bavulla binmiş. \"Kırk yıl aynı kapıyı açtım, bir kere de kapatayım dedim.\" İskeledekiler akşam anladı: dönüş jetonu almamış.",
    every = [
      ...FAREWELL.map((q) => ["mahalle", `cenaze:${q.id}:muzeyyen:`, q]), ...LEAVING.map((q) => ["mahalle", `veda:${q.id}:nurettin:`, q]), ...WED.map((q) => ["mahalle", `dugun:${q.id}:gulsum:necdet`, q]),
      ...COMING.map((q) => ["mahalle", `yeni:${q.id}:hikmet:`, q]), ["mahalle", `es:${WIDOW.id}:sukran:`, WIDOW], ...SEASON.map((q) => ["son", `son:${q.id}`, q]),
      ...Object.entries(LOSS).flatMap(([k, l]) => l.map((q) => ["yas", `yas:${k}:${q.id}`, q])), ["yas", "yas:ev:evde", HOUSE],
    ];
  let moments = 0;
  for (const [id, what, q] of every) {
    await shut();
    await raise(id, what, { now: { text: long, was: "Müzeyyen Baysal", look: { skin: 1, hair: 6, style: 6, top: 6, bottom: 5, build: 1, extra: 576 }, rel: 40, friends: ["nuri"] } });
    assert.ok(await page.locator("#panel .an .an-kisi").count(), what);
    assert.equal(await page.locator("#panel .an [data-w]").count(), q.ways.length, `${what} can be answered`);
    moments++;
    await look(what, ["son:kagit", "yas:anne:sabah"].includes(what) || q.id === "sela" || q.id === "zil" || q.id === "davetiye" ? `an-${q.id}` : "", SMALL);
    await se(() => (window.__se.world().player.career.at = null));
  }
  report.moments = moments;
  await shut();

  // ---- the end of it, with everything there could be to share ----
  const w = await se(() => structuredClone(window.__se.world())),
    now = await se(() => window.__se.minute()),
    kids = [["Muhammed Emirhan", 31.2], ["Defne", 24.4], ["Poyraz", 12.1]].map(([n, a]) => Object.assign(makeKid(w, Math.round(now - a * 365 * 1440), "sukran", n), { next: 1e9, care: "", rel: 82, f: a > 23 ? { yol: 2, okudu: 1 } : {} })),
    ready = (kids, big) => se(([kids, big]) => {
      const w = window.__se.world(),
        p = w.player,
        m = window.__se.minute();
      Object.assign(p, { name: big ? "Aleksandra Wiśniewska-Kowalczyk Öztürkeş" : "J", money: 420.5, props: [], cars: [], shop: null, held: null });
      p.bio.age = 84;
      Object.assign(p.fin, { bank: big ? 1234567.89 : 0, altin: big ? 987 : 0, usd: 0, eur: 0, stocks: {}, bonds: [], loan: big ? { principal: 9000, rate: 0.016, months: 12, paid: 4, instalment: 1830.55, nextDue: m + 9000, missed: 0 } : null, icra: big ? null : { debt: 34567.8, since: 0, stage: 2 } });
      if (big) {
        p.props = [["daire1", "Martı Apartmanı · 1+1"], ["daire2", "Fener Apartmanı · 2+1"], ["otuzbirler", "Otuzbirler Apartmanı · 1+1"], ["dk-selvi", "Selvi Apartmanı'nın altı"]].map(([id, label]) => ({ id, kind: id.startsWith("dk") ? "dukkan" : "daire", label, base: 235000, paid: 230000, let: false, cond: 80 }));
        p.home = { kind: "mulk", tier: 1, rent: 0, prop: "daire1" };
        p.cars = [{ id: 1, k: "motor", x: 30, y: 22, a: 0, v: 0, fuel: 1, cond: 70, col: 1, how: "own", tax: m + 9000 }];
        p.phone.ious = [{ who: "cemil", v: -140, due: m + 7200 }, { who: "arif", v: 90, due: m + 7200 }];
      }
      p.love = { ...p.love, who: big ? "sukran" : null, stage: big ? 4 : 0, huzur: 80, kids: structuredClone(kids) };
      w.nesil = big ? [{ name: "Hacer", sex: "k", look: p.look, born: -60 * 365 * 1440, died: -900 * 1440, how: "", left: 41230, job: "Has Fırın", mate: "", kids: ["J"], town: "van" }] : [];
      w.npcs.find((n) => n.id === "nuri").rel.player = 70;
      w.npcs.find((n) => n.id === "kadir").rel.player = -48;
      w.over = `${"12 Mart 2071"} sabahı, 84 yaşında, uykusunda. Pencere açıktı, çay suyu konmuştu; altını bir komşu kapattı.`;
      window.__se.open("over");
    }, [kids, big]);
  await ready(kids, true);
  assert.equal(await page.locator("#panel .mirascilar button").count(), 3);
  assert.match(await page.textContent("#panel"), /Poyraz ile sürdür.*6 yıl sonra/s);
  assert.match(await page.textContent("#panel"), /Ondan öncekiler.*Hacer/s);
  await look("the end of a life", "son");
  await press("kim:0");
  assert.match(await page.textContent("#panel"), /Martı Apartmanı.*Banka kredisi.*Kalan.*Eşin payı.*Çocuk başına \(3\).*Veraset vergisi/s);
  await look("the notary's table", "masa");
  await page.evaluate(() => (document.querySelector("#panel .sheet").scrollTop = 1e6));
  await look("the notary's table, the three ways", "masa-alt");
  await press("geri");
  assert.equal(await page.locator("#panel .mirascilar button").count(), 3, "and back again");
  await press("kim:1");
  await press("al:kalsin");
  assert.match(await page.textContent("#panel"), /Anahtarlar masada/);
  await look("whoever has the keys now", "yeni");
  await press("basla");
  await page.waitForSelector("#panel", { state: "hidden" });
  let p = await me();
  assert.equal(p.name, "Defne");
  assert.equal(p.home.prop, "daire1");
  assert.ok(p.props.length >= 1 && p.fin.bank > 0);
  const before = await se(() => window.__se.minute());
  await page.waitForFunction((m) => window.__se.minute() > m + 5, before, { timeout: 20000 });
  assert.equal(await se(() => window.__se.world().npcs.length), 49);
  await page.waitForTimeout(700);
  await page.screenshot({ path: join(out, "heir-sokak.png") });
  assert.equal(await se(() => Math.round(window.__se.world().npcs.find((n) => n.id === "nuri").rel.player)), 35);
  await se(() => window.__se.open("journal", "life"));
  assert.match(await page.textContent("#panel"), /Soy ağacı.*Hacer.*Aleksandra/s);
  await page.evaluate(() => [...document.querySelectorAll("#panel h3")].find((h) => /Soy ağacı/.test(h.textContent)).scrollIntoView());
  await look("the line one comes from", "soy");
  await se(() => window.__se.phone("aile"));
  assert.match(await page.textContent("#panel"), /Annen.*Baban|Baban.*Annen/s);
  await look("their own people now", "aile");
  await shut();
  await se(() => window.__se.open("journal", "people"));
  await look("the neighbours, some of them new", "", SMALL);
  await shut();

  // ---- with nothing but a debt, and a child who is not grown yet ----
  await ready([kids[2]], false);
  await look("the end of a poor life", "son-borc", SMALL);
  await press("kim:0");
  assert.match(await page.textContent("#panel"), /Borç maldan çok/);
  assert.equal(await page.locator('#panel [data-heir="al:kalsin"]').count(), 0, "nothing to keep");
  await look("a table with nothing on it", "masa-borc", SMALL);
  await press("al:ret");
  assert.match(await page.textContent("#panel"), /on sekizine kadar/);
  await look("six years later", "", SMALL);
  await press("basla");
  await page.waitForSelector("#panel", { state: "hidden" });
  p = await me();
  assert.deepEqual([p.name, p.fin.icra, p.home.kind], ["Poyraz", null, "kira"]);

  // ---- the keys handed over by hand ----
  await se((kid) => {
    const w = window.__se.world(),
      p = w.player,
      m = window.__se.minute();
    p.bio.born = m - 57 * 365 * 1440;
    p.fin.bank = 90000;
    p.love.kids = [{ ...kid, born: Math.round(m - 25 * 365 * 1440) }];
    window.__se.phone("aile", "cocuk");
  }, kids[1]);
  const give = page.locator('#panel [data-ph^="devret"]');
  await give.scrollIntoViewIfNeeded();
  await look("a grown child's page, with the keys on it", "anahtar");
  await give.tap();
  await page.waitForSelector("#panel .son");
  assert.match(await page.textContent("#panel"), /Anahtar.*Bağış vergisi.*Geri dönüşü yok/s);
  await look("the keys on the table", "devir");
  await press("al:devir");
  assert.match(await page.textContent("#panel"), /Otogarda/);
  await press("basla");
  await page.waitForSelector("#panel", { state: "hidden" });
  p = await me();
  assert.ok(p.family.kin.find((k) => k.name === "Poyraz")?.alive, "and the telephone will ring from there");

  report.looked = looked;
  report.problems = [...new Set(problems)];
  report.errors = [...new Set(errs)];
  await ctx.close();
  assert.deepEqual(report.problems, [], report.problems.slice(0, 5).join(" | "));
  assert.deepEqual(report.errors, [], report.errors.join(" | "));
  return report;
}
