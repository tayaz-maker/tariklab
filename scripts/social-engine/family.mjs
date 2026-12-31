// One's own people, met the way a hand meets them: run by bot.mjs and tour.mjs. The house one grew up in is chosen in the creator,
// the telephone rings of a Sunday evening and is answered, everything they ring about is laid out on the smallest screens; they come
// to stay and are spoken to in the kitchen, somebody takes the other key and sleeps by the wall, and a wedding goes from the first
// table to the last dance. Every page on the way is measured at every size.
import assert from "node:assert/strict";
import { join } from "node:path";
import { RINGS, TOWNS, HOUSES } from "../../src/games/social-engine/world/family/kin.ts";
import { STAY } from "../../src/games/social-engine/world/family/stay.ts";
import { BETWEEN, SECRETS, SHARED } from "../../src/games/social-engine/world/family/couple.ts";
import { STEPS } from "../../src/games/social-engine/world/family/wedding.ts";
import { SIZES, audit, turned } from "./phone.mjs";
import { life } from "./road.mjs";
import { misread } from "./worst.mjs";

const SMALL = [[320, 568], [667, 375]];

export async function familyChecks(browser, base, out) {
  const report = {},
    problems = [];
  let looked = 0;
  const phone = () => browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true }),
    looker = (page, se) => async (label, picture = "", sizes = SIZES) => {
      await page.waitForTimeout(sizes === SMALL ? 40 : 240);
      for (const [width, height] of sizes) {
        await page.setViewportSize({ width, height });
        await page.waitForTimeout(sizes === SMALL ? 30 : 60);
        looked++;
        for (const b of [...(await se(audit)), ...(await se(misread))]) problems.push(`${label} at ${width}×${height}: ${b}`);
      }
      await page.setViewportSize({ width: 390, height: 844 });
      if (picture) await page.screenshot({ path: join(out, `family-${picture}.png`) });
    };

  // ---- where one comes from is chosen, or left to chance ----
  {
    const ctx = await phone(),
      page = turned(await ctx.newPage()),
      se = (fn, arg) => page.evaluate(fn, arg);
    await page.goto(`${base}?qa=1`);
    await page.waitForFunction(() => window.__se);
    await page.tap("#new");
    await page.waitForSelector("#creator:not([hidden])");
    await page.fill("#name", "Yolcu");
    await page.tap("#rpg-roll");
    for (let i = 0; i < 3; i++) await page.tap("#creator-back");
    assert.equal(await page.getAttribute("#creator", "data-step"), "gecmis");
    await page.selectOption("#house", "ciftci");
    await page.selectOption("#town", "trabzon");
    assert.match(await page.textContent("#house-text"), /Toprak/);
    await looker(page, se)("the creator: the house one grew up in", "yaratma");
    for (let i = 0; i < 3; i++) await page.tap("#creator-next");
    assert.match(await page.textContent("#creator-sum"), /Trabzon/);
    await page.tap("#start");
    await page.waitForFunction(() => window.__se.world());
    const f = await se(() => window.__se.world().player.family);
    assert.deepEqual([f.ev, f.town, f.kin.length], ["ciftci", "trabzon", 3], "and that is where they are");
    await ctx.close();
  }

  const ctx = await phone(),
    { page, errs, se } = await life(ctx, base, true),
    look = looker(page, se),
    alone = async () => {
      for (let i = 0; i < 8 && (await page.locator("#talk").isVisible()); i++) {
        await page.locator("#talk-opts button").last().tap({ timeout: 2000 }).catch(() => {});
        await page.waitForTimeout(150);
      }
    },
    shut = async () => {
      for (let i = 0; i < 4 && (await page.locator("#panel").isVisible()); i++) {
        await page.keyboard.press("Escape");
        await page.waitForTimeout(80);
      }
    },
    /** To a minute, with nothing in hand and nobody waiting. */
    until = (to, at) => se(([to, at]) => {
      const w = window.__se.world(),
        p = w.player;
      for (let i = 0; i < 500 && window.__se.minute() < to; i++) {
        w.convo = null;
        w.fight = null;
        p.law.charges = [];
        p.career.at = null;
        p.held = null;
        window.__se.skipTo((window.__se.minute() + Math.min(600, to - window.__se.minute())) % 1440);
      }
      w.convo = null;
      w.fight = null;
      p.career.at = null;
      Object.assign(p, { held: null, seat: null, sleepUntil: 0, hunger: 5, energy: 100, ...(at ? { x: at[0], y: at[1] } : {}) });
      p.done.restDay = Math.floor(window.__se.minute() / 1440);
    }, [to, at]),
    me = () => se(() => structuredClone(window.__se.world().player)),
    minute = () => se(() => window.__se.minute()),
    press = async (code, says) => {
      await page.locator(`#panel [data-ph="${code}"]`).first().tap();
      await page.waitForTimeout(70);
      const said = (await page.locator("#panel .ph-said").count()) ? await page.textContent("#panel .ph-said") : "";
      if (says) assert.match(said, says, `${code} says "${said}"`);
      return said;
    },
    open = async (app, arg = "") => {
      await alone();
      await shut();
      await se(([a, b]) => window.__se.phone(a, b), [app, arg]);
      await page.waitForTimeout(80);
    },
    /** One thing that has come up, put on the page. */
    raise = (id, what) => se(([id, what]) => {
      const p = window.__se.world().player;
      p.career.at = { k: "aile", id, m: window.__se.minute(), what, step: 0 };
      window.__se.open("mesai");
    }, [id, what]),
    answered = async () => {
      await page.locator("#panel .an [data-w]").first().tap();
      await page.waitForTimeout(150);
      if (await page.locator('#panel [data-w="kapat"]').count()) await page.locator('#panel [data-w="kapat"]').tap();
      await se(() => {
        const p = window.__se.world().player;
        p.career.at = null;
        // whoever was asked to come at once, and went, is back for what follows
        if (p.held === "memleket") Object.assign(p, { held: null, sleepUntil: 0 });
      });
    };
  await se(() => {
    const p = window.__se.world().player;
    p.done.zaman = 1;
    p.phone.plan = 1e9;
  });

  // ---- the page: every kind of house, and a town for each kind of land ----
  let i = 0;
  for (const [t, ev] of TOWNS.map((q, k) => [q.id, HOUSES[k % HOUSES.length].id])) {
    await se(([t, ev]) => Object.assign(window.__se.world().player.family, { town: t, ev }), [t, ev]);
    await open("aile");
    const pic = page.locator("#panel .aile-ev");
    assert.ok((await pic.evaluate((e) => e.naturalWidth)) > 100, `${t}: the house is drawn`);
    await page.screenshot({ path: join(out, `family-ev-${t}.png`), clip: await pic.boundingBox() });
    if (i++ % 5 === 0) await look(`home: ${t}, ${ev}`, i === 1 ? "memleket" : "");
  }
  const calm = await me();
  await press("aileara:anne");
  assert.ok((await me()).family.kin[0].rel > calm.family.kin[0].rel, "somebody was glad of it");
  await press("ailepara:100", /₺100/);
  await se(() => {
    const f = window.__se.world().player.family;
    Object.assign(f, { debt: 1234.5, due: window.__se.minute() - 5, gold: 2 });
    f.kin[1].rel = 12;
    f.kin[1].sag = 20;
  });
  await open("aile");
  await look("home: a debt, two coins and somebody who is not speaking", "borclu");
  await press("aileode:1234.5", /Borç bitti/);
  await shut();
  await open("home");
  await look("sixteen on the telephone", "ekran");
  await shut();

  // ---- it rings, and is taken up ---- (by itself, as telephones do)
  await se(() => window.__se.sakin(false));
  await until((await minute()) + 1440, [33.5, 22.5]);
  await se(() => {
    const w = window.__se.world();
    w.player.family.next = window.__se.minute() + 1;
    w.player.opening = undefined;
    // the hour has to be one at which people ring
    window.__se.skipTo(19 * 60 + 35);
    w.convo = null;
    w.player.career.at = null;
    w.player.family.next = window.__se.minute() + 1;
  });
  await page.waitForSelector("#panel .an", { timeout: 20000 });
  assert.match(await page.textContent("#panel .eyebrow"), /Telefon/);
  await look("the telephone rings", "ariyor");
  await answered();
  await shut();

  await se(() => window.__se.sakin(true));
  // ---- everything they ring about, everything that comes up between people under one roof ----
  let rings = 0;
  await se(() => {
    const w = window.__se.world(),
      p = w.player;
    p.family.f.hasta = 2;
    p.ortak = { id: "tarkan", since: window.__se.minute(), mood: 60, owed: 0, next: 1e9, f: {} };
    Object.assign(p.love, { who: "elif", stage: 4, since: window.__se.minute() });
  });
  await page.waitForTimeout(300);
  await se(() => (window.__se.world().player.love.es ??= { pay: 1800, purse: 500, joint: false, secret: "siir", hints: 1, next: 1e9, f: {} }));
  for (const [id, list] of [["ara", [...RINGS, { id: "teyze" }]], ["kal", STAY], ["ortak", SHARED], ["es", BETWEEN], ["sir", SECRETS]])
    for (const q of list) {
      await shut();
      await raise(id, q.id);
      assert.ok(await page.locator("#panel .an .an-kisi").count(), `${id}: ${q.id}`);
      rings++;
      await look(`${id}: ${q.id}`, ["cati", "bedava", "telefon"].includes(q.id) ? `an-${q.id}` : "", SMALL);
      await se(() => (window.__se.world().player.career.at = null));
    }
  report.moments = rings;
  await shut();
  await open("aile", "ev");
  await look("a wife, and somebody in the other bed", "evdekiler");
  await press("esaksam");
  await press("eshesap:1", /Tek hesap/);

  // ---- under one roof: they are seen there, spoken to, and asleep by the wall ----
  const home = await se(() => {
    const w = window.__se.world(),
      p = w.player;
    Object.assign(p.love, { who: null, stage: 0, es: null });
    const at = window.__se.bed();
    return [at[0] + 1, at[1] + 1];
  });
  await until((Math.floor((await minute()) / 1440) + 1) * 1440 + 18 * 60, home);
  await se(() => {
    const f = window.__se.world().player.family;
    f.ev = "isci";
    for (const k of f.kin) k.alive = true;
    f.visit = { from: window.__se.minute() - 10, until: window.__se.minute() + 3 * 1440 };
  });
  await until((await minute()) + 70, home);
  await page.waitForFunction(() => (window.__se.world().player.house.folk ?? []).length >= 2, null, { timeout: 20000 });
  await shut();
  await page.waitForTimeout(900);
  await page.screenshot({ path: join(out, "family-mutfak.png") });
  // a step towards whoever is nearest, and a word
  let spoke = "";
  for (let k = 0; k < 40 && !spoke; k++) {
    await se(() => {
      const w = window.__se.world(),
        p = w.player,
        q = (p.house.folk ?? []).find((x) => x.pi >= x.path.length && x.pose !== "uyku") ?? p.house.folk[0];
      p.career.at = null;
      for (const [dx, dy] of [[0, 1], [-1, 1], [1, 1], [-1, 0], [1, 0], [0, -1]]) if (window.__se.free(q.x + dx * 0.9, q.y + dy * 0.9)) {
        Object.assign(p, { x: q.x + dx * 0.9, y: q.y + dy * 0.9 });
        break;
      }
      for (const n of w.npcs) if (Math.hypot(n.x - p.x, n.y - p.y) < 3) n.hidden = "away";
    });
    await page.waitForTimeout(200);
    if ((await se(() => window.__se.target()?.kind)) !== "aile") continue;
    assert.match(await page.textContent("#prompt"), /Konuş/);
    await page.tap("#prompt");
    await page.waitForTimeout(150);
    spoke = await se(() => window.__se.world().toast?.text ?? "");
    if (await page.locator("#panel .an").count()) await answered();
  }
  assert.ok(spoke.length > 8, "a word is had with them");
  report.spoke = spoke.slice(0, 60);
  await shut();
  await until((Math.floor((await minute()) / 1440) + 1) * 1440 + 90, home);
  await page.waitForTimeout(900);
  await page.screenshot({ path: join(out, "family-gece.png") });
  assert.ok(await se(() => window.__se.world().player.house.folk.some((q) => q.pose === "uyku")), "somebody sleeps by the wall");

  // ---- the other key ----
  await se(() => {
    const p = window.__se.world().player;
    p.ortak = null;
    p.family.visit = null;
  });
  await until((Math.floor((await minute()) / 1440) + 1) * 1440 + 11 * 60, home);
  await open("aile", "ev");
  await look("who is looking for a room", "oda");
  await page.locator('#panel [data-ph^="ortakal:"]').first().tap();
  await page.waitForTimeout(80);
  assert.ok((await me()).ortak, "somebody moves in");
  await look("a flatmate", "ortak");
  await press("ortakcik", /Bir kez daha/);
  assert.ok(!(await me()).ortak.f.cik, "one press puts nobody out");
  await shut();

  // ---- from a ring to the last dance ----
  await se(() => {
    const w = window.__se.world(),
      p = w.player;
    p.ortak = null;
    p.bio.sex = "e";
    p.family.visit = null;
    for (const [j, n] of w.npcs.entries()) n.rel.player = [70, 30, 12, 4][j % 4];
    w.npcs.find((n) => n.id === "elif").hidden = null;
    Object.assign(p.love, { who: "elif", stage: 3, since: window.__se.minute(), plan: null, es: null });
    p.fin.bank = 90000;
  });
  await open("aile", "dugun");
  await look("a wedding to be planned", "dugun-bos");
  await press("toren:tanisma", /Rıhtım Lokantası/);
  await look("the first table is laid", "dugun-tanisma");
  await se(() => {
    const q = window.__se.world().player.love.plan;
    Object.assign(q, { met: window.__se.minute(), asked: window.__se.minute(), on: null, view: 66 });
  });
  await open("aile", "dugun");
  for (const code of ["hall:sokak", "menu:pilav", "music:davul", "wear:arif", "photo:usta", "list:herkes"]) await press(`sec:${code}`);
  const plan = (await me()).love.plan;
  assert.deepEqual([plan.hall, plan.menu, plan.music, plan.wear, plan.photo, plan.list], ["sokak", "pilav", "davul", "arif", "usta", "herkes"]);
  await look("a wedding in the street for everybody", "dugun-plan");
  await se(() => (window.__se.world().player.fin.bank = 40));
  await open("aile", "dugun");
  await look("and no money for it", "dugun-acik");
  await se(() => (window.__se.world().player.fin.bank = 90000));
  await shut();
  for (const hall of ["belediye", "sokak", "salon", "kir"]) {
    await se((h) => (window.__se.world().player.love.plan.hall = h), hall);
    await raise("dugun", "dugun:halay");
    await page.waitForTimeout(250);
    await page.screenshot({ path: join(out, `family-dugun-${hall}.png`) });
    await se(() => (window.__se.world().player.career.at = null));
    await shut();
  }
  for (const [k, list] of Object.entries(STEPS)) {
    await se((sex) => (window.__se.world().player.bio.sex = sex), k === "gelen" ? "k" : "e");
    for (const q of list) {
      await raise("dugun", `${k === "gelen" ? "isteme" : k}:${q.id}`);
      assert.ok(await page.locator("#panel .an-sahne").count(), `${k}: ${q.id} has its picture`);
      rings++;
      await look(`${k}: ${q.id}`, ["sofra", "tuz", "kurdele", "agla", "tuzluk"].includes(q.id) ? `an-${q.id}` : "", SMALL);
      await se(() => (window.__se.world().player.career.at = null));
      await shut();
    }
  }
  report.moments = rings;
  // the date is taken at the registry on a working day, and the evening is danced to its end
  await se(() => {
    const p = window.__se.world().player;
    p.bio.sex = "e";
    Object.assign(p.love.plan, { hall: "sokak", on: null, date: 0, paid: 0 });
  });
  const start = await minute();
  let d = Math.floor(start / 1440) + 1;
  while ((d + 1) % 7 > 4) d++; // day 0 was a Tuesday
  await until(d * 1440 + 11 * 60, [33.5, 22.5]);
  await open("aile", "dugun");
  await page.locator('#panel [data-ph="svc:nikah"]').tap();
  await page.waitForTimeout(150);
  await look("the registry", "nikah");
  await page.locator('#panel [data-svc="nikah:gun"]').tap();
  await page.waitForTimeout(120);
  const date = (await me()).love.plan.date;
  assert.ok(date > (await minute()) + 14 * 1440, "a Saturday some weeks away");
  await shut();
  await open("ajanda");
  assert.match(await page.textContent("#panel"), /Düğün/);
  await shut();
  await until(date - 12);
  await se(() => {
    const w = window.__se.world(),
      p = w.player,
      door = w.player.love.plan;
    p.career.at = null;
    p.career.job = null;
    p.shop = null;
    door.on ??= { k: "dugun", m: door.date };
  });
  await open("aile", "dugun");
  await look("the day itself", "dugun-gun");
  await page.locator('#panel [data-ph^="yol:"]').first().tap();
  for (let k = 0; k < 120 && !(await page.locator("#panel .an-sahne").count()); k++) {
    await alone();
    if (/gir/i.test((await page.textContent("#prompt")) ?? "")) await page.tap("#prompt", { timeout: 1000 }).catch(() => {});
    await page.waitForTimeout(150);
  }
  assert.ok(await page.locator("#panel .an-sahne").count(), `the door is not found: ${await page.textContent("#prompt")}`);
  for (let k = 0; k < 6 && (await page.locator("#panel .an [data-w]").count()); k++) {
    if (k === 1) await look("the evening goes on", "dugun-an");
    await page.locator("#panel .an [data-w]").first().tap();
    await page.waitForTimeout(150);
  }
  const after = await me();
  assert.equal(after.love.stage, 4, "married");
  assert.ok(after.fin.altin > 0, "with something pinned on");
  report.married = Math.round(after.fin.altin * 100) / 100;
  await shut();

  // ---- a few days there, and back at the pier ----
  await until((Math.floor((await minute()) / 1440) + 2) * 1440 + 10 * 60, [33.5, 22.5]);
  await open("aile");
  await page.locator('#panel [data-ph="ailegit:2"]').tap();
  await page.waitForTimeout(300);
  assert.equal((await me()).held, "memleket", "on the coach");
  assert.match(await page.textContent("#sleep"), /Memleket/);
  await page.screenshot({ path: join(out, "family-yolda.png") });
  await se(() => {
    const p = window.__se.world().player;
    for (let k = 0; k < 9 && p.held === "memleket"; k++) window.__se.skipTo((window.__se.minute() + 600) % 1440);
  });
  await page.waitForTimeout(200);
  const back = await me();
  assert.ok(back.held !== "memleket" && back.hunger < 40, "back, and fed");

  Object.assign(report, { looked, problems: [...new Set(problems)], errors: errs });
  assert.deepEqual(report.problems, []);
  assert.deepEqual(errs, []);
  await ctx.close();
  return report;
}
