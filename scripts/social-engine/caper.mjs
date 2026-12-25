// A job from the kitchen table to the bag on the shoulder, done with a finger: run by bot.mjs and tour.mjs. The table, the look round, the
// counters that have something for one night; every single thing that can happen inside, on the smallest screens; a till in daylight; whoever
// saw it, and the commissioner.
import assert from "node:assert/strict";
import { join } from "node:path";
import { BOX, CROWD, DECK, DOOR, EXTRA, GREED, NATURE, OWN_BEAT, TARGETS, WAYOUT } from "../../src/games/social-engine/world/capers.ts";
import { goodNight } from "../../src/games/social-engine/sim/caper.ts";
import { SIZES, audit } from "./phone.mjs";
import { life } from "./road.mjs";
import { misread } from "./worst.mjs";

const SMALL = [[320, 568], [667, 375]],
  DAY = 1440;

export async function caperChecks(browser, base, out) {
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
      if (picture) await page.screenshot({ path: join(out, `caper-${picture}.png`) });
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
        if (w.player.isler) w.player.isler.now = null;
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
        p.law.racon = 40;
        p.inv.levye = p.inv.bicak = 1;
        Object.assign(p, more);
      }, [m, at, more]);
      const had = await se(() => window.__se.minute());
      await page.waitForFunction((m) => window.__se.minute() > m, had, { timeout: 20000 });
    },
    counter = async (svc) => {
      await se((s) => window.__se.open(`svc:${s}`), svc);
      await page.waitForTimeout(120);
      const t = await page.textContent("#panel");
      assert.doesNotMatch(t, /[{}]|undefined|NaN/, svc);
      return t;
    },
    press = async (id) => {
      await page.locator(`#panel [data-svc="${id}"]`).tap();
      await page.waitForTimeout(140);
      return page.textContent("#panel");
    };

  // ---- at the table ----
  let day = 48;
  while (!goodNight("pasaj", day * DAY + 1430)) day++;
  await to((day - 2) * DAY + 13 * 60, TARGETS.pasaj.door, { crew: { name: "Lodosçular", kasa: 0, raid: null, how: {}, log: [], f: {}, hands: ["ferhat", "baris"].map((id) => ({ id, sadik: 70, ucret: 120, job: "bos", turf: "carsi", since: 0, usta: 2, out: 0, why: "", borc: 0, goz: 0 })) } });
  assert.match(await counter("suc"), /Sofrayı kur/);
  await look("the dark page", "", SMALL);
  await press("go:masa");
  await look("an empty table", "masa-bos");
  await press("sec:pasaj");
  for (const id of ["yol:sessiz", "el:ferhat", "el:baris"]) await press(id);
  await look("a table with a plan on it", "masa");
  await shut();
  // a look round from before the door, with the big button
  await page.waitForFunction(() => window.__se.target()?.id === "kesif", null, { timeout: 8000 });
  await page.locator("#prompt").tap();
  await page.waitForFunction(() => window.__se.world().player.held === "kesif", null, { timeout: 4000 });
  await se(() => window.__se.speed(16));
  await page.waitForFunction(() => !window.__se.world().player.held, null, { timeout: 20000 });
  await se(() => window.__se.speed(1));
  await page.waitForFunction((t) => document.querySelector("#toast").textContent.startsWith(t.slice(0, 30)), TARGETS.pasaj.look.giris.text, { timeout: 5000 });
  assert.deepEqual(await se(() => window.__se.world().player.isler.plan.facts), ["giris"]);
  await se(() => (window.__se.world().player.isler.plan.facts = ["giris", "icerisi", "saat"]));
  // what one fetches for the night
  for (const [svc, id] of [["giyim", "yelek"], ["kaporta", "minibus"]]) {
    assert.match(await counter(svc), /Bir gecelik/);
    await look(`${svc}, with something for one night`, "", SMALL);
    await press(`alet:${id}`);
  }
  await counter("masa");
  await look("everything seen to", "masa-dolu");

  // ---- the night ----
  await to((day + 1) * DAY + 80, TARGETS.pasaj.door);
  await page.waitForFunction(() => window.__se.target()?.id === "isbasi", null, { timeout: 8000 });
  await page.locator("#prompt").tap();
  await page.waitForSelector("#panel .an-yol", { timeout: 5000 });
  let turns = 0;
  while (await se(() => window.__se.world().player.career.at?.k === "isbasi")) {
    if (turns === 1) await look("inside", "gece");
    await page.locator("#panel .an-yol [data-w^='yol:']").first().tap();
    await page.waitForTimeout(160);
    assert.ok(++turns < 9);
  }
  await look("out again", "", SMALL);
  assert.ok(await page.locator("#panel [data-w='kapat']").isVisible());
  await page.locator("#panel [data-w='kapat']").tap();
  await se(() => (window.__se.world().chase = null));
  report.turns = turns;

  // ---- every thing that can happen in there ----
  let met = 0;
  const scene = async (k, style, b, more = {}) => {
    const text = await se(([k, style, id, more]) => {
      const w = window.__se.world(),
        p = w.player,
        m = window.__se.minute();
      p.career.at = null;
      p.isler.now = { k, style, m: m - (id.length % 3), sec: 90, limit: 330, noise: 44, bag: 52, trace: 0, deck: [id, "x"], facts: ["giris", "saat", "icerisi"], kit: ["telsiz"], hands: ["ferhat"], good: true, ...more };
      p.career.at = { k: "isbasi", id: k, m, step: 1, what: id };
      window.__se.open("mesai");
      return document.querySelector("#panel").textContent;
    }, [k, style, b.id, more]);
    assert.doesNotMatch(text, /[{}]|undefined|NaN/, b.id);
    assert.ok(text.includes(b.ways[0][0].slice(0, 12)), `${b.id}: ${text.slice(0, 90)}`);
    await look(`inside: ${b.id}`, met === 9 ? "is" : "", SMALL);
    met++;
  };
  for (const style of ["sessiz", "kilik", "sert"]) for (const b of [...DOOR[style], ...DECK[style], BOX[style], ...(style === "sessiz" ? [...Object.values(OWN_BEAT), GREED] : [])]) {
    const k = Object.keys(OWN_BEAT).find((q) => OWN_BEAT[q] === b) ?? ["pasaj", "galeri", "ambar"][met % 3];
    await scene(k, style, b);
  }
  for (const b of [...Object.values(NATURE).flat(), ...CROWD, ...EXTRA, ...WAYOUT]) await scene("kasa", "sert", b, { who: ["zeki", "hatice", "kadir"][met % 3], eyes: met % 4, hands: [], facts: [], limit: 120 });
  report.met = met;

  // ---- a till in daylight ----
  await to((day + 2) * DAY + 9 * 60, [24.5, 20.5]);
  await se(() => window.__se.speed(16));
  await page.waitForFunction(() => window.__se.world().npcs.some((n) => n.id === "zeki" && n.act.type === "work" && !n.hidden && n.pi >= n.path.length), null, { timeout: 60000 });
  await se(() => {
    window.__se.speed(1);
    const w = window.__se.world(),
      n = w.npcs.find((q) => q.id === "zeki");
    w.player.career.at = w.convo = null;
    for (const [x, y] of [[0, 1.2], [1.2, 0], [-1.2, 0], [0, -1.2]]) if (window.__se.free(n.x + x, n.y + y)) return Object.assign(w.player, { x: n.x + x, y: n.y + y });
  });
  await counter("suc");
  await press("kasa");
  await page.waitForSelector("#panel .an-yol", { timeout: 5000 });
  await look("a till in daylight", "kasa");
  while (await se(() => window.__se.world().player.career.at?.k === "isbasi")) {
    await page.locator("#panel .an-yol [data-w^='yol:']").nth(1).tap();
    await page.waitForTimeout(160);
  }
  await page.locator("#panel [data-w='kapat']").tap();
  assert.ok(await se(() => window.__se.world().player.law.charges.some((c) => c.k === "gasp" && c.who)));

  // ---- whoever saw it, and the commissioner ----
  await to(day * DAY + 15 * 60, [24.5, 20.5]);
  await se(() => {
    const w = window.__se.world();
    w.player.law.charges = [{ k: "gasp", m: 0, proof: 0.85, who: "nuri" }];
    w.player.law.heat = 0; // (nobody is looking for him while he talks, however long that takes)
    Object.assign(w.npcs.find((n) => n.id === "nuri"), { hidden: null, x: 25.6, y: 20.5, path: [], pi: 0, act: { type: "idle", until: window.__se.minute() + 600 } });
    window.__se.talk("nuri");
  });
  await page.waitForTimeout(250);
  assert.match(await page.textContent("#talk-opts"), /görmemiş ol/);
  await look("somebody who saw it", "tanik");
  await page.locator("#talk-opts button").filter({ hasText: "Bir derdin var mı" }).tap();
  await page.waitForTimeout(250);
  assert.ok(await se(() => !!window.__se.world().player.law.charges[0].sus));
  await se(() => (window.__se.world().convo = null));
  assert.match(await counter("suc"), /Görenler/);
  await look("the list of whoever saw", "", SMALL);
  await shut();
  await se(() => {
    const w = window.__se.world(),
      m = window.__se.minute();
    w.player.law.hat = { since: m, paid: 0, said: 0, miss: 0 };
    w.player.law.heat = 0;
    // (he stays where he stands, however long a slow browser takes to look at him)
    Object.assign(w.npcs.find((n) => n.id === "kenan"), { hidden: null, x: 25.6, y: 20.5, path: [], pi: 0, act: { type: "idle", until: m + 600 } });
    window.__se.talk("kenan");
  });
  await page.waitForTimeout(250);
  await look("the commissioner", "komiser");
  await page.locator("#talk-opts button").filter({ hasText: "Zarf" }).tap();
  await page.waitForTimeout(200);
  assert.ok(await se(() => window.__se.world().player.law.hat.paid > window.__se.minute()));
  await ctx.close();
  return { ...report, looked, problems, errors: errs };
}
