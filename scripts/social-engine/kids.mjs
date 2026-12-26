// Children, met the way a hand meets them: run by bot.mjs and tour.mjs. The months before, the form held out at the bed and the name
// chosen from it; one of every age in one flat, by day, at night and at the swings; everything that comes up in eighteen years laid
// out on the smallest screens; a page for each, with who looks after them, their school and what else they go to; one taken by the
// hand out of the door and across the park, in front of whom nothing goes on; two houses after a divorce; and somebody grown up.
import assert from "node:assert/strict";
import { join } from "node:path";
import { kidsIn, makeKid } from "../../src/games/social-engine/sim/family/child.ts";
import { BIRTHDAY, COMING, DOES, KID_MOMENTS, REPORT, VELI } from "../../src/games/social-engine/world/family/kids.ts";
import { SIZES, audit } from "./phone.mjs";
import { life } from "./road.mjs";
import { misread } from "./worst.mjs";

const SMALL = [[320, 568], [667, 375]];
const AGES = [["Defne", 0.4], ["Ege", 2.2], ["Nehir", 4.4], ["Poyraz", 7.5], ["İdil", 11.5], ["Mert", 15.4]];

export async function kidChecks(browser, base, out) {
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
      if (picture) await page.screenshot({ path: join(out, `kids-${picture}.png`) });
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
      await shut();
      await se(([a, b]) => window.__se.phone(a, b), [app, arg]);
      await page.waitForTimeout(80);
    },
    /** One thing that has come up, put on the page. */
    raise = (what) => se((what) => {
      window.__se.world().player.career.at = { k: "aile", id: "cocuk", m: window.__se.minute(), what, step: 0 };
      window.__se.open("mesai");
    }, what);
  await se(() => {
    const p = window.__se.world().player;
    Object.assign(p.done, { zaman: 1 });
    p.phone.plan = 1e9;
    p.opening = undefined;
    p.fin.bank = 60000;
    p.family.next = 1e9;
    Object.assign(p.love, { who: "elif", stage: 4, since: window.__se.minute(), huzur: 80 });
    p.love.es = { pay: 1800, purse: 500, joint: false, secret: "siir", hints: 1, next: 1e9, f: {} };
  });

  // ---- the months before, and the bed ----
  const at0 = await minute();
  await se((m) => (window.__se.world().player.love.expecting = m + 200 * 1440), at0);
  await open("aile", "cocuk");
  assert.match(await page.textContent("#panel .ph-body"), /hafta.*Bekleniyor/s);
  await look("a child on the way", "yolda");
  let moments = 0;
  for (const q of COMING) {
    await shut();
    await raise(`-1:${q.id}`);
    assert.ok(await page.locator("#panel .an .an-kisi").count(), `on the way: ${q.id}`);
    moments++;
    await look(`on the way: ${q.id}`, q.id === "cubuk" ? "an-cubuk" : "", SMALL);
    await se(() => (window.__se.world().player.career.at = null));
  }
  await shut();
  await se(() => (window.__se.world().player.love.expecting = window.__se.minute() + 2));
  // two hours of a day, and a form is held out
  await until((await minute()) + 6);
  await page.waitForFunction(() => window.__se.world().player.love.kids.length === 1, null, { timeout: 20000 });
  await se(() => window.__se.skipTo((window.__se.minute() + 50) % 1440));
  let form = false;
  for (let i = 0; i < 60 && !form; i++) {
    await shut();
    form = await se(() => {
      const w = window.__se.world(),
        a = w.player.career.at;
      w.convo = null;
      if (a && a.what !== "0:isim") w.player.career.at = null;
      if (a?.what === "0:isim") window.__se.open("mesai");
      return a?.what === "0:isim";
    });
    await page.waitForTimeout(150);
  }
  assert.match(await page.textContent("#panel .an"), /Adı\?/);
  assert.equal(await page.locator("#panel .an [data-w]").count(), 3, "three names to choose from");
  await look("the form at the bed", "isim");
  const name = (await page.locator("#panel .an [data-w]").first().textContent()).trim();
  await page.locator("#panel .an [data-w]").first().tap();
  await page.waitForTimeout(150);
  report.named = (await me()).love.kids[0].name;
  assert.ok(report.named.length > 1 && name.includes(report.named), `${name} is ${report.named}`);
  await shut();

  // ---- one of every age ----
  const w = await se(() => structuredClone(window.__se.world())),
    now = await minute(),
    kids = AGES.map(([n, a]) => Object.assign(makeKid(w, Math.round(now - a * 365 * 1440), "elif", n), { care: "nine", next: 1e9, school: a > 6 ? "devlet" : "", f: { gun: Math.floor(now / 1440) } }));
  await se((kids) => (window.__se.world().player.love.kids = kids), kids);
  const every = [
    ...KID_MOMENTS.map((q) => [q.id, q.from]), ...BIRTHDAY.map((q) => [q.id, q.from]), ...Object.values(REPORT).flat().map((q) => [q.id, q.from]), ...VELI.map((q) => [q.id, q.from]),
    ["izin", 0.3], ["okul", 6], ["yol", 15], ["velayet", 7],
  ];
  for (const [id, from] of every) {
    const i = Math.max(0, AGES.findLastIndex(([, a]) => a <= from + 0.6));
    await shut();
    if (id === "velayet") await se(() => (window.__se.world().player.love.divorce = { until: 1e9, fault: false, contested: true }));
    await raise(`${i}:${id}`);
    assert.ok(await page.locator("#panel .an .an-kisi").count(), id);
    assert.ok(await page.locator("#panel .an [data-w]").count(), `${id} can be answered`);
    moments++;
    await look(id, ["cam", "kasa", "karneiyi", "velayet", "okul"].includes(id) ? `an-${id}` : "", SMALL);
    await se(() => {
      const p = window.__se.world().player;
      p.career.at = null;
      p.love.divorce = undefined;
      delete p.love.divorce;
    });
  }
  report.moments = moments;
  await shut();
  for (let i = 0; i < AGES.length; i++) {
    await open("aile", "cocuk");
    await press(`kacinci:${i}`);
    assert.match(await page.textContent("#panel .mk-kisi"), new RegExp(AGES[i][0]));
    await look(`the page of ${AGES[i][0]}`, `sayfa-${i}`);
    await page.evaluate(() => (document.querySelector("#panel .ph-body").scrollTop = 420));
    await look(`the page of ${AGES[i][0]}, further down`, "", SMALL);
  }
  await press("kacinci:2");
  const had = (await me()).fin.bank;
  await press("bakim:2:kres", /₺780/);
  await press("kurs:2:resim");
  await press("kacinci:3");
  await press("okulu:3:ozel", /kravat/);
  assert.ok((await me()).fin.bank < had - 2000, "and each of it is paid for");
  await shut();

  // ---- under one roof ----
  const bed = await se(() => window.__se.bed()),
    home = [bed[0] + 1.5, bed[1] + 2],
    day = Math.floor((await minute()) / 1440);
  await until((day + 1) * 1440 + 19 * 60, home);
  // At 19:00 a teenager can still be at the swings until 19:20 or 20:20. Account for all six
  // on the actual evening first. Then see them all come indoors in the rain, at the same hour.
  const evening = await se(() => structuredClone(window.__se.world())),
    ids = AGES.map((_, i) => `cocuk${i}`),
    inside = (house) => (house.folk ?? []).filter((q) => /^cocuk/.test(q.id) && !q.out).map((q) => q.id).sort(),
    room = inside(evening.player.house),
    street = (evening.player.house.sokak ?? []).filter((q) => !q.out).map((q) => q.id);
  assert.deepEqual(room, kidsIn(evening).sort(), "every child due home is in the room");
  assert.deepEqual([...room, ...street].sort(), ids, "all six are present exactly once");
  await se(() => {
    const w = window.__se.world(), m = window.__se.minute();
    w.weather = { kind: "rain", from: m, to: m + 60 };
  });
  await page.waitForFunction(() => (window.__se.world().player.house.folk ?? []).filter((q) => /^cocuk/.test(q.id)).length === 6, null, { timeout: 20000 });
  await page.waitForTimeout(900);
  assert.deepEqual(inside((await me()).house), ids, "all six by name under one roof");
  await page.screenshot({ path: join(out, "kids-aksam.png") });
  await until((day + 2) * 1440 + 90, home);
  await page.waitForTimeout(900);
  await page.screenshot({ path: join(out, "kids-gece.png") });
  assert.ok((await se(() => window.__se.world().player.house.folk.filter((q) => q.pose === "uyku").length)) >= 5, "asleep");
  await page.waitForTimeout(200);

  // ---- by the hand, out of the door and across the park ----
  let d = day + 3;
  while ((d + 1) % 7 < 5) d++; // day 0 was a Tuesday: a Saturday or a Sunday
  await until(d * 1440 + 10 * 60 + 30, home);
  await se(() => {
    const w = window.__se.world();
    w.weather = { ...w.weather, kind: "clear", from: window.__se.minute(), to: window.__se.minute() + 900 };
    // whoever is ill stays in
    for (const k of w.player.love.kids) delete k.f.hasta;
    for (const n of w.npcs) if (Math.hypot(n.x - w.player.x, n.y - w.player.y) < 4) n.hidden = "away";
  });
  await page.waitForTimeout(500);
  await se(() => window.__se.open("svc:cocuk:2"));
  await page.waitForTimeout(150);
  await look("the sheet of somebody of four", "birlikte");
  await page.locator('#panel [data-svc="el"]').tap();
  await page.waitForTimeout(150);
  assert.equal((await me()).house.el, 3, "taken by the hand");
  await shut();
  await se(() => {
    const p = window.__se.world().player;
    Object.assign(p, { x: 66.4, y: 18.9 });
    Object.assign(p.house.yan, { x: 65.6, y: 18.9, path: [], pi: 0 });
  });
  await page.waitForTimeout(700);
  assert.match(await page.textContent("#prompt"), /Salla/);
  await page.screenshot({ path: join(out, "kids-salincak.png") });
  await page.tap("#prompt");
  await page.waitForTimeout(250);
  const swung = await me();
  assert.ok(swung.love.kids[2].f["yap:salincak"] > 0 && swung.love.kids[2].nese > 50, "and up they go");
  assert.ok(DOES.salincak.includes(await se(() => window.__se.world().toast?.text)), "and what came of it is said");
  await page.screenshot({ path: join(out, "kids-sallan.png") });
  await until((await minute()) + 40, [66.4, 19.4]);
  // nothing goes on in front of a child
  await se(() => window.__se.open("svc:suc"));
  await page.waitForTimeout(150);
  report.careful = await se(() => {
    const p = window.__se.world().player;
    return [p.house.el, p.law.sabika ?? 0];
  });
  assert.equal(report.careful[0], 3);
  await shut();
  // a step at a time, a hand's length behind
  await page.keyboard.down("d");
  await page.waitForTimeout(900);
  await page.keyboard.up("d");
  const far = await se(() => {
    const p = window.__se.world().player;
    return Math.hypot(p.house.yan.x - p.x, p.house.yan.y - p.y);
  });
  assert.ok(far < 3.5, `${far} steps behind`);
  await page.waitForTimeout(300);
  await page.screenshot({ path: join(out, "kids-el.png") });

  // ---- the others are at the swings of a fair afternoon ----
  await se(() => {
    const p = window.__se.world().player;
    p.house.el = 0;
    p.house.yan = null;
  });
  let out_ = 0;
  for (let k = 1; k < 14 && !out_; k++) {
    await until((d + k) * 1440 + 17 * 60, [63.5, 17.5]);
    await se(() => {
      const w = window.__se.world();
      w.weather = { ...w.weather, kind: "clear", from: window.__se.minute(), to: window.__se.minute() + 300 };
    });
    await page.waitForTimeout(500);
    out_ = await se(() => (window.__se.world().player.house.sokak ?? []).filter((q) => q.x < 90).length);
  }
  assert.ok(out_ > 0, "somebody is out to play");
  await page.waitForTimeout(900);
  await page.screenshot({ path: join(out, "kids-park.png") });
  report.out = out_;

  // ---- two houses, and somebody grown ----
  for (const how of ["sira", "onda", "sende"]) {
    await se((how) => {
      const p = window.__se.world().player;
      Object.assign(p.love, { who: null, stage: 0, es: null, exes: ["elif"] });
      for (const k of p.love.kids) Object.assign(k, { kimde: how, care: "nine" });
    }, how);
    await open("aile", "cocuk");
    await press("kacinci:3");
    await look(`two houses: ${how}`, how === "sira" ? "ikiev" : "");
    await open("ajanda");
    if (how !== "sende") assert.match(await page.textContent("#panel"), /geliyor|dönüyor|sende/, how);
    await look(`the agenda: ${how}`, "", SMALL);
  }
  await se(() => {
    const l = window.__se.world().player.love;
    l.kids = [l.kids[5], l.kids[4]];
    l.kids.forEach((k, j) => Object.assign(k, { born: window.__se.minute() - (19 + j * 4) * 365 * 1440, kimde: "", care: "", school: "", club: "", f: { yol: j + 1 } }));
  });
  for (const j of [0, 1]) {
    await open("aile", "cocuk");
    await press(`kacinci:${j}`);
    await look(`grown up: ${j}`, `buyuk-${j}`);
  }
  // whoever is sitting at the doctor's still has a telephone in their hand: turning a page of it is not walking out
  await se(() => Object.assign(window.__se.world().player, { held: "muayene", sleepUntil: window.__se.minute() + 40 }));
  await press("kacinci:0");
  assert.equal(await page.locator('#panel [data-ph="kacinci:0"]').getAttribute("aria-pressed"), "true", "the page is still there, and has been turned");
  await se(() => Object.assign(window.__se.world().player, { held: null, sleepUntil: 0 }));
  await shut();

  Object.assign(report, { looked, problems: [...new Set(problems)], errors: errs });
  assert.deepEqual(report.problems, []);
  assert.deepEqual(errs, []);
  await ctx.close();
  return report;
}
