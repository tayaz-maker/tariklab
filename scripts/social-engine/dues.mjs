// Money over the years, met the way a hand meets it: run by bot.mjs and tour.mjs. The front page on the first of January; the landlady when a
// year is up, in every way she can say it and with the sums of a cheap year and of a dear one; the flat she needs herself; the summer the lira
// fell; what stands about all of it on the page on one's own life and in the agenda; the owner's side of it on the telephone; and an ordinary
// life in the last December before two noughts are dropped, when every label in the game is as long as it will ever be, page by page.
import assert from "node:assert/strict";
import { join } from "node:path";
import { FALLING, NEED_IT, RENT_TALK } from "../../src/games/social-engine/world/money/dues.ts";
import { dateOf } from "../../src/games/social-engine/core/time.ts";
import { levelIn, monthNo } from "../../src/games/social-engine/core/prices.ts";
import { SIZES, audit } from "./phone.mjs";
import { life } from "./road.mjs";
import { COUNTERS, PAGES, TABS, misread } from "./worst.mjs";

const SMALL = [[320, 568], [667, 375]],
  DAY = 1440,
  /** Noon of a day of the calendar, in minutes of the game. */
  on = (y, mo, d = 1, tod = 12 * 60) => {
    let day = Math.round((y - 2017) * 365.25 + (mo - 4) * 30.44) - 20;
    for (let q = dateOf(day * DAY); q.y < y || (q.y === y && q.mo < mo) || q.d !== d; q = dateOf(day * DAY)) day++;
    return day * DAY + tod;
  };

export async function duesChecks(browser, base, out) {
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
      if (picture) await page.screenshot({ path: join(out, `dues-${picture}.png`) });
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
    /** To another day, with the prices of that day and nobody in the way. */
    to = async (m, more = {}) => {
      // a question put to one's face stays until it is answered; with nothing asked any more its page closes itself
      await se(() => {
        window.__se.world().player.career.at = null;
        if (document.querySelector("#panel .an") && !document.querySelector("#panel").hidden) window.__se.open("mesai");
      });
      await shut();
      await se(([m, more]) => {
        const w = window.__se.world(),
          p = w.player;
        w.tick = (m - 300) * 20;
        delete w.eco.lev; // the sums are put down afresh, as they would be said that day
        w.convo = w.fight = null;
        w.over = null;
        Object.assign(p, { held: null, sleepUntil: 0, hunger: 10, energy: 90 });
        Object.assign(p.rent, { owed: 0, due: m + 9000 });
        window.__sus();
        p.career.at = null;
        p.career.next = 0;
        p.service.st = "yapti";
        p.bio.born = m - 31 * 525600;
        w.folk = { y: 3000, plan: [], pairs: {}, log: [] };
        Object.assign(p.home, { kind: "kira", tier: 1, prop: null, ...more });
      }, [m, more]);
      // over into the next one, counted from the minute that was set and not from whatever is read after it
      await page.waitForFunction((m) => window.__se.minute() > m, m, { timeout: 20000 });
    },
    raise = (id, what) => se(([id, what]) => {
      window.__se.world().player.career.at = { k: "para", id, m: window.__se.minute(), what };
      window.__se.open("mesai");
    }, [id, what]),
    me = () => se(() => structuredClone(window.__se.world().player));

  // ---- the first of January, with the paper ----
  await to(on(2024, 1, 1, 7 * 60 + 28), { rent: 1300, since: on(2020, 5) });
  await page.waitForFunction(() => window.__se.world().player.phone.msgs.some((q) => q.from === "gazete"), null, { timeout: 30000 });
  await se(() => window.__se.phone("konu", "gazete"));
  assert.match(await page.textContent("#panel"), /Asgari ücret net ₺17\.002,12\. Geçen yıl fiyatlar yüzde 64,8 arttı\./);
  await look("the front page", "gazete");

  // ---- a year is up, said in all six ways in a cheap year and in the dearest one ----
  let asked = 0;
  for (const [y, was, ask, law] of [[2018, 1010.4, 1260, 1150], [2054, 987.65, 3870.5, 1123.4]]) {
    for (const q of RENT_TALK) {
      await to(on(y, 12, 9), { rent: was, since: on(y - 1, 12), f: { yil: 1 } });
      await raise("kira", `${q.id}:${q.over ? ask : law - 20}:${law}`);
      assert.equal(await page.locator("#panel .an [data-w]").count(), q.over ? 3 : 2, `${q.id} can be answered`);
      await look(`${y}: ${q.id}`, y === 2054 && (q.id === "karsi" || q.id === "cay") ? `kira-${q.id}` : "", SMALL);
      asked++;
    }
    // held to the law, with a finger
    await page.locator('#panel .an [data-w="yol:kanun"]').tap();
    await page.waitForTimeout(200);
    assert.ok(Math.abs((await me()).home.rent - law) < 0.01, "what the law says is what is paid from now on");
    await look(`${y}: the answer`, "", SMALL);
  }
  for (let k = 0; k < NEED_IT.text.length; k++) {
    await to(on(2054, 12, 9), { rent: 987.65, since: on(2050, 12), f: { yil: 4 } });
    await raise("ihtiyac", String(k));
    assert.equal(await page.locator("#panel .an [data-w]").count(), 3);
    await look(`she needs it herself: ${k}`, k ? "" : "ihtiyac", SMALL);
    asked++;
  }
  await page.locator('#panel .an [data-w="yol:para"]').tap();
  await page.waitForTimeout(200);
  const p = await me();
  assert.ok(p.home.f.cik > (await se(() => window.__se.minute())) + 40 * DAY, "forty-five days to go");
  await look("paid to go", "", SMALL);
  await shut();
  await se(() => window.__se.open("journal", "life"));
  assert.match(await page.textContent("#panel"), /Boşaltma günü/);
  await look("the page on one's own life, in 2054", "hayat-2054");
  await se(() => {
    window.__se.world().player.home.f.cik = window.__se.minute() + 9 * 1440;
    window.__se.phone("ajanda");
  });
  assert.match(await page.textContent("#panel"), /Evi boşaltma günü/);
  await look("the agenda, with the boxes in it", "ajanda");
  for (const who of ["hasan", "kadir"]) {
    await to(on(2018, 8, 14, 18 * 60), { rent: 1100, since: on(2017, 5), f: { yil: 1 } });
    await se(() => (window.__se.world().player.fin.bank = 5000));
    await raise("kur", who);
    assert.equal(await page.locator("#panel .an [data-w]").count(), FALLING.ways.length);
    await look(`the summer of 2018: ${who}`, who === "kadir" ? "kur" : "", SMALL);
    asked++;
  }
  report.asked = asked;

  // ---- the owner's side: five ways to answer Nevzat ----
  await to(on(2054, 12, 9), { rent: 987.65, since: on(2050, 12), f: { yil: 4 } });
  await se(() => {
    const w = window.__se.world(),
      p = w.player,
      m = window.__se.minute();
    p.fin.bank = 90000;
    p.props = [{ id: "daire1", label: "Martı Apartmanı · 1+1", kind: "daire", base: 142000, paid: 142000, cond: 80, let: true, tenant: { id: "rana", rent: 620, since: m - 1816 * 1440, dep: 620, mood: 60, owed: 0, f: { an: 1e12 } } }];
    p.phone.msgs = [{ id: p.phone.next++, from: "nevzat", m, kind: "kirazam", ref: "daire1", text: "Grafiker Rana (Martı Apartmanı · 1+1) on gün sonra bir yılı dolduruyor. Kanunun tavanı yüzde 65,9. Kira ₺64.500, aynısı bugün ₺154.900 ediyor; ne yapalım?", until: m + 9000,
      opts: [["100", "Tavandan artır"], ["50", "Yarısı kadar"], ["0", "Kalsın"], ["150", "Rayicini iste"], ["tespit", "Kira davası aç · ₺43.500"]].map(([id, label]) => ({ id, label })) }];
    window.__se.phone("konu", "nevzat");
  });
  await look("a tenant's year is up", "kiracim");
  await page.locator("#panel .ph-opts button, #panel [data-ph]").filter({ hasText: "Tavandan artır" }).first().tap();
  await page.waitForTimeout(200);
  assert.ok((await me()).props[0].tenant.rent > 625, "and it went up");

  // ---- a sum typed at the counter is in the lira of the day ----
  const day = on(2024, 5, 14, 11 * 60),
    unit = levelIn(monthNo(day));
  await to(day, { rent: 1500, since: on(2020, 5), f: { yil: 4 } });
  await se(([a, b]) => Object.assign(window.__se.world().player, { money: a, fin: { ...window.__se.world().player.fin, bank: b, icra: null } }), [3000 / unit, 100 / unit]);
  await se(() => window.__se.open("svc:atm"));
  await page.locator("#svc-amount").fill("1.250");
  await page.locator('#panel [data-svc="yatir"]').tap();
  await page.waitForTimeout(200);
  assert.match(await page.textContent("#panel"), /₺1\.250/, "said as it was typed");
  const q = await me();
  assert.ok(Math.abs(q.fin.bank * unit - 1350) < 0.2 && Math.abs(q.money * unit - 1750) < 0.2, `${q.money * unit} in the pocket, ${q.fin.bank * unit} at the bank`);
  await look("the cash machine in 2024", "atm", SMALL);

  // ---- the last December before two noughts go: every label at its longest, on the smallest screens ----
  const longest = async () => {
      await to(on(2054, 12, 9), { rent: 2350.25, since: on(2050, 12), f: { yil: 4 } });
      await se(() => {
        const p = window.__se.world().player;
        p.money = 640.5;
        Object.assign(p.fin, { bank: 24350.75, usd: 120, eur: 80, altin: 14 });
        p.stats.saglik = 80;
      });
    },
    pages = [...TABS.map((t) => ["journal", t]), ...PAGES.map((a) => ["phone", a]), ...COUNTERS.map((c) => ["open", `svc:${c}`])];
  let laid = 0;
  await longest();
  for (const [how, what] of pages) {
    await shut();
    const there = await se(([how, what]) => (how === "phone" ? (window.__se.phone(what), true) : how === "journal" ? (window.__se.open("journal", what), true) : window.__se.open(what)), [how, what]);
    if (!there) continue;
    laid++;
    await look(`2054: ${how} ${what}`, ["life", "banka", "svc:kose", "svc:emlak"].includes(what) ? `2054-${what.replace(":", "-")}` : "", SMALL);
  }
  assert.ok(laid > 55, `${laid} pages were laid out`);
  report.pages = laid;
  assert.deepEqual(errs, []);
  assert.deepEqual([...new Set(problems)], [], problems.slice(0, 12).join("\n"));
  await ctx.close();
  return { ...report, looked };
}
