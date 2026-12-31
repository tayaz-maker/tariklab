// One's own walls, used the way a hand uses them: run by bot.mjs and tour.mjs. The paper beside a door is walked to and read,
// a flat is bought from it, put on the board, let to whoever came, and what the tenant can ring about is laid out on the
// smallest screens; at home the walls are painted, a dinner is ordered and comes to the door, and work that was asked for is
// sat down to, finished and handed over. Every page on the way is measured at every size.
import assert from "node:assert/strict";
import { join } from "node:path";
import { LEASE } from "../../src/games/social-engine/world/money/tenancy.ts";
import { DEEDS } from "../../src/games/social-engine/world/money/lease.ts";
import { SIZES, audit } from "./phone.mjs";
import { life } from "./road.mjs";
import { misread } from "./worst.mjs";

const SMALL = [[320, 568], [667, 375]];

export async function estateChecks(browser, base, out) {
  const report = {},
    ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true }),
    { page, errs, se } = await life(ctx, base, true),
    problems = [];
  let looked = 0;
  const look = async (label, picture = "", sizes = SIZES) => {
      await page.waitForTimeout(sizes === SMALL ? 40 : 240);
      for (const [width, height] of sizes) {
        await page.setViewportSize({ width, height });
        await page.waitForTimeout(sizes === SMALL ? 30 : 60);
        looked++;
        for (const b of [...(await se(audit)), ...(await se(misread))]) problems.push(`${label} at ${width}×${height}: ${b}`);
      }
      await page.setViewportSize({ width: 390, height: 844 });
      if (picture) await page.screenshot({ path: join(out, `estate-${picture}.png`) });
    },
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
    until = (to, [x, y]) => se(([to, x, y]) => {
      const w = window.__se.world(),
        p = w.player;
      for (let i = 0; i < 400 && window.__se.minute() < to; i++) {
        w.convo = null;
        w.fight = null;
        p.law.charges = [];
        p.career.at = null;
        p.held = null;
        const left = to - window.__se.minute();
        window.__se.skipTo((window.__se.minute() + Math.min(600, left)) % 1440);
      }
      w.convo = null;
      w.fight = null;
      p.career.at = null;
      Object.assign(p, { held: null, seat: null, sleepUntil: 0, hunger: 5, energy: 100, x, y });
      p.done.restDay = Math.floor(window.__se.minute() / 1440);
    }, [to, x, y]),
    me = () => se(() => structuredClone(window.__se.world().player)),
    day = () => se(() => Math.floor(window.__se.minute() / 1440)),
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
    };

  // ---- no deed yet: the telephone knows the doors, and the button reads the paper on the wall ----
  await until((await day()) * 1440 + 1440 + 11 * 60, [DEEDS.marti.x + 5, DEEDS.marti.y + 0.9]);
  await se(() => {
    const p = window.__se.world().player;
    p.fin.bank = 1500000;
    p.done.zaman = 1;
    for (const n of window.__se.world().npcs) {
      n.rel.player = 40;
      if (!p.phone.who.includes(n.id)) p.phone.who.push(n.id);
    }
  });
  await open("mulk");
  await look("no deed yet", "bos");
  await page.locator('#panel [data-ph^="yol:9.3"]').tap();
  for (let i = 0; i < 80 && !(await page.locator('#panel [data-svc^="al:"]').count()); i++) {
    await alone();
    if (/Oku/.test((await page.textContent("#prompt")) ?? "")) await page.tap("#prompt", { timeout: 1000 }).catch(() => {});
    await page.waitForTimeout(150);
  }
  assert.ok(await page.locator('#panel [data-svc^="al:"]').count(), `the paper is not read: ${await page.textContent("#prompt")}`);
  await look("the paper beside the door", "kagit");
  await page.locator('#panel [data-svc="al:daire1"]').tap();
  await page.waitForTimeout(120);
  assert.match(await page.textContent("#panel"), /Tapu senin/);
  await shut();

  // ---- on the board, and whoever comes to look ----
  await open("mulk");
  await look("one deed", "liste");
  await press("mulkum:daire1");
  await look("a flat of one's own", "daire");
  await press("iste:daire1:-", /ayda/);
  await press("iste:daire1:-");
  for (let d = 0; d < 40 && !(await me()).props[0].offers?.length; d++) await until(((await day()) + 1) * 1440 + 12 * 60, [DEEDS.marti.x + 5, DEEDS.marti.y + 0.9]);
  assert.ok((await me()).props[0].offers?.length, "somebody comes to look");
  await open("mulkum", "daire1");
  await look("who came to look", "bakan");
  await page.locator('#panel [data-ph^="anahtar:daire1:"]').first().tap();
  await page.waitForTimeout(80);
  assert.ok((await me()).props[0].tenant, "the key is handed over");
  await se(() => {
    const q = window.__se.world().player.props[0];
    Object.assign(q.tenant, { owed: 1234.5 });
    q.faults = [{ k: "cati", m: window.__se.minute() - 40000 }, { k: "priz", m: window.__se.minute() }];
  });
  await open("mulkum", "daire1");
  await look("a tenant who owes, and a roof that leaks", "kiraci");
  await press("ihtar:daire1", /İhtar gitti/);
  await press("ustacagir:daire1:cati", /geliyor/);
  await press("cik:daire1:para", /Emin misin/);
  assert.ok(!(await me()).props[0].tenant.f.out, "one press puts nobody out");

  // ---- everything a tenant rings about, on the smallest screens ----
  let rings = 0;
  for (const q of LEASE) {
    await shut();
    await se((id) => {
      const p = window.__se.world().player;
      p.career.at = { k: "kiraci", id: "daire1", m: window.__se.minute(), what: id };
      window.__se.open("mesai");
    }, q.id);
    assert.ok(await page.locator("#panel .an").count(), q.id);
    rings++;
    await look(`a tenant rings: ${q.id}`, q.id === "kedi" ? "an" : "", SMALL);
  }
  await page.locator("#panel .an [data-w]").first().tap();
  await page.waitForTimeout(200);
  if (await page.locator('#panel [data-w="kapat"]').count()) await page.locator('#panel [data-w="kapat"]').tap();
  await se(() => (window.__se.world().player.career.at = null));
  await shut();
  report.rings = rings;

  // ---- at home: a colour is chosen and rolled on to the wall, dinner comes to the door ----
  const home = [12.5, 7.5];
  await until(((await day()) + 1) * 1440 + 12 * 60, home);
  await open("esya", "tadilat");
  await look("works in a rented flat", "tadilat");
  await press("renk:wall:gece");
  await page.locator('#panel [data-ph="boya:ev"]').tap();
  await page.waitForTimeout(300);
  assert.equal((await me()).house.look?.wall, "gece", "the wall is the colour that was chosen");
  await until(((await day()) + 1) * 1440 + 12 * 60, home);
  await page.waitForTimeout(900);
  await page.screenshot({ path: join(out, "estate-duvar.png") });
  await open("esya", "cagir");
  await look("who can be called", "cagir");
  await press("soyle:pide", /Kurye/);
  await se(() => window.__se.sakin(false)); // whoever brings it rings by themselves
  await shut();
  for (let i = 0; i < 90 && !(await page.locator("#panel .an").count()); i++) {
    await alone();
    await se(([x, y]) => Object.assign(window.__se.world().player, { x, y }), home);
    await page.waitForTimeout(700);
  }
  assert.match(await page.textContent("#panel"), /Barış/, "somebody rings with a dinner");
  await look("at the door", "kapi", SMALL);
  await page.locator('#panel .an [data-w="yol:1"]').tap();
  await page.waitForTimeout(200);
  if (await page.locator('#panel [data-w="kapat"]').count()) await page.locator('#panel [data-w="kapat"]').tap();
  await shut();
  await se(() => window.__se.sakin(true));

  // ---- work that was asked for: taken, sat down to, handed over ----
  await se(() => {
    const w = window.__se.world(),
      p = w.player,
      m = window.__se.minute();
    p.house.box = [];
    p.house.items = [{ id: 901, k: "bilgisayar", x: 9, y: 4 }];
    p.house.rev++;
    p.phone.plan = m + 1e6;
    Object.assign(p.free, { next: 9, list: [{ id: 1, craft: "tasarim", who: "nuri", what: 0, pay: 95, need: 60, done: 0, due: m + 4000, st: 0, polish: 0, back: 0 }, { id: 2, craft: "yazilim", who: "muzeyyen", what: 0, pay: 1234, need: 420, done: 60, due: m + 9000, st: 1, polish: 0, back: 1 }] });
  });
  await open("is", "evden");
  await press("zanaat:tasarim", /duyuldu/);
  await look("work at home", "evden");
  await press("siparisal:1", /aldın/);
  await se(([x, y]) => Object.assign(window.__se.world().player, { x, y, energy: 95 }), home);
  await open("is", "evden");
  await page.locator('#panel [data-ph="otur:1"]').tap();
  await page.waitForTimeout(200);
  assert.equal((await me()).held, "evis", "down to it");
  await until((await se(() => window.__se.minute())) + 62, home);
  await se(() => {
    const o = window.__se.world().player.free.list.find((q) => q.id === 1);
    o.done = o.need;
  });
  await open("is", "evden");
  await look("finished, and not yet handed over", "bitti");
  const said = await press("teslimet:1");
  assert.ok(said.length > 12, "something is said about it");
  report.handed = /hesabında/.test(said) ? "liked" : "came back";
  await shut();

  Object.assign(report, { looked, problems: [...new Set(problems)], errors: errs });
  assert.deepEqual(report.problems, []);
  assert.deepEqual(errs, []);
  await ctx.close();
  return report;
}
