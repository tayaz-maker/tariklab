// What comes through the letter box, met the way a hand meets it: run by bot.mjs and tour.mjs. Three bills paid with a finger, one left
// until the light goes out, and the flat by a candle; a line, a membership and the three times it asks whether one is sure; a card asked
// for, used in a shop, paid, and its cash; what is put aside; the gold day asked about, sat through and hosted; and a coin bought, moved and
// sold, before and after the morning its exchange does not open. Every leaf of the bank is measured on every size of phone.
import assert from "node:assert/strict";
import { join } from "node:path";
import { dateOf } from "../../src/games/social-engine/core/time.ts";
import { SIZES, audit } from "./phone.mjs";
import { life } from "./road.mjs";
import { misread } from "./worst.mjs";

const SMALL = [[320, 568], [667, 375]],
  DAY = 1440,
  /** A minute of a day of the calendar. */
  on = (y, mo, d = 1, tod = 12 * 60) => {
    let day = Math.max(0, Math.round((y - 2017) * 365.25 + (mo - 4) * 30.44) - 20);
    for (let q = dateOf(day * DAY); q.y !== y || q.mo !== mo || q.d !== d; q = dateOf(day * DAY)) day++;
    return day * DAY + tod;
  };

export async function billChecks(browser, base, out) {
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
      if (picture) await page.screenshot({ path: join(out, `bills-${picture}.png`) });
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
      await se(() => {
        window.__se.world().player.career.at = null;
        if (document.querySelector("#panel .an") && !document.querySelector("#panel").hidden) window.__se.open("mesai");
      });
      await shut();
      await se(([m, more]) => {
        const w = window.__se.world(),
          p = w.player;
        w.tick = (m - 300) * 20;
        delete w.eco.lev;
        w.convo = w.fight = null;
        w.over = null;
        Object.assign(p, { held: null, sleepUntil: 0, hunger: 10, energy: 90 });
        Object.assign(p.rent, { owed: 0, due: m + 90000 });
        window.__sus();
        p.career.next = 0;
        p.service.st = "yapti";
        p.bio.born = m - 31 * 525600;
        w.folk = { y: 3000, plan: [], pairs: {}, log: [] };
        Object.assign(p.fin, more);
      }, [m, more]);
      // over into the next one, counted from the minute that was set and not from whatever is read after it
      await page.waitForFunction((m) => window.__se.minute() > m, m, { timeout: 20000 });
    },
    /** One leaf of the bank, however it is reached, and what a press on it says. */
    leaf = async (id) => {
      await se((id) => window.__se.phone("banka", id), id);
      await page.waitForTimeout(80);
    },
    press = async (code) => {
      await page.locator(`#panel [data-ph="${code}"]`).tap();
      await page.waitForTimeout(120);
      return (await page.locator("#panel .ph-said").textContent().catch(() => "")) ?? "";
    },
    me = () => se(() => structuredClone(window.__se.world().player));

  // ---- three bills on the table, paid with a finger ----
  await to(on(2017, 6, 20), { bank: 2000 });
  await se(() => {
    const p = window.__se.world().player,
      m = window.__se.minute();
    p.money = 60;
    p.house.items.push({ id: 900, k: "bilgisayar", x: 0, y: 0 });
    delete p.bills;
    window.__se.phone("banka", "fatura");
    Object.assign(p.bills, { auto: false, due: [["el", 41.35], ["su", 15.8], ["net", 65]].map(([k, sum], i) => ({ k, sum, m, by: m + (4 + i) * 1440, ...(i ? {} : { late: true }) })) });
  });
  await leaf("fatura");
  await look("the bills", "fatura");
  assert.match(await page.textContent("#panel"), /Ev interneti/);
  const before = (await me()).fin.bank;
  assert.match(await press("fode:el"), /Elektrik ödendi: ₺41,35/);
  await press("fode:su");
  await press("fode:net");
  assert.ok(Math.abs(before - (await me()).fin.bank - 122.15) < 0.01, "three bills and not a kuruş more");
  await press("talimat:1");
  assert.equal((await me()).bills.auto, true);
  // the line: faster, and out of the promise given for it
  await press("hat:hizli");
  assert.match(await press("hatkapat"), /cayma bedeli/);
  assert.equal((await me()).bills.net, "");
  await look("without a line", "", SMALL);
  await press("fode:net");
  // a membership is taken out with one press and given up with four
  await press("uye:perde");
  for (let i = 0; i < 3; i++) {
    await press("uyecik:perde");
    if (!i) await look("are you sure", "emin", SMALL);
    assert.ok((await me()).bills.uye.perde, "asked again");
  }
  assert.match(await press("uyecik:perde"), /üyeliğin bitti/);
  assert.equal((await me()).bills.uye.perde, undefined);

  // ---- nobody pays, and somebody comes with a seal ----
  await to(on(2017, 11, 3, 20 * 60 + 40));
  await se(() => {
    const w = window.__se.world(),
      p = w.player,
      m = window.__se.minute();
    p.bills.auto = false;
    p.bills.due = [{ k: "el", sum: 54.3, m, by: m - 30 * 1440, late: true }];
    p.bills.cut = { el: m };
    Object.assign(p.home, { kind: "kira", tier: 1 });
    p.house.items = [{ id: 901, k: "lamba", x: 12, y: 5 }, { id: 902, k: "berjer", x: 13, y: 6 }];
    p.house.rev++;
    p.x = 10.5;
    p.y = 5.5;
  });
  await page.waitForTimeout(700);
  await page.screenshot({ path: join(out, "bills-mum.png") });
  await leaf("fatura");
  await look("cut off", "kesik");
  assert.match(await press("fode:el"), /Elektrik açıldı/);
  assert.equal((await me()).bills.cut.el, undefined);
  await shut();
  await page.waitForTimeout(400);
  await page.screenshot({ path: join(out, "bills-isik.png") });

  // ---- a card ----
  await to(on(2018, 10, 22), { bank: 900, card: null, sicil: 70 });
  await se(() => {
    const p = window.__se.world().player,
      d = Math.floor(window.__se.minute() / 1440);
    p.career.job = { post: "firin", rung: 0, m: 0, up: 0, trial: 0, note: 60, off: false, pay: 1500, day: d, in: 0, miss: 0, worked: 260, since: d - 400, leave: 5, away: 0, mate: 0 };
  });
  await leaf("kart");
  await look("no card yet", "", SMALL);
  await press("kartal");
  assert.ok((await me()).fin.card.limit >= 1500, `a limit of ${(await me()).fin.card.limit}`);
  await press("kartne:hep");
  // a television bigger than the purse, on the card, in six parts
  await se(() => window.__se.phone("esya"));
  const tv = await se(() => {
    const p = window.__se.world().player;
    p.fin.bank = 120;
    p.money = 10;
    return [...document.querySelectorAll('#panel [data-ph^="esya:"]')].map((b) => b.dataset.ph).find((c) => c === "esya:tv") ?? "";
  });
  assert.ok(tv, "there is a television in the shop");
  await press(tv);
  const card = (await me()).fin.card;
  assert.equal(card.taksit.length, 1, "it went on the card");
  assert.equal(card.taksit[0].left, 6);
  await leaf("kart");
  await look("a card with something on it", "kart");
  await se(() => {
    const c = window.__se.world().player.fin.card,
      m = window.__se.minute();
    Object.assign(c, { owed: 640.4, min: 192.12, by: m + 9 * 1440, open: 85.5 });
    window.__se.world().player.fin.bank = 3000;
  });
  await leaf("kart");
  await look("a statement", "ekstre");
  assert.match(await press("kartode:asgari"), /ödendi/);
  await press("kartode:borc");
  const cash = await se(() => document.querySelector('#panel [data-ph^="kartnakit:"]').dataset.ph);
  assert.match(await press(cash), /çıktı/);
  await press("kartode:hepsi");
  assert.match(await press("kartkes"), /makasla/);
  assert.equal((await me()).fin.card, null);

  // ---- what is put aside ----
  await leaf("birikim");
  await look("nothing put aside", "", SMALL);
  await press("artan:altin");
  assert.equal((await me()).routine.save, "altin");
  await se(() => document.querySelector('#panel [data-ph^="bes:"]').click());
  await page.waitForTimeout(100);
  assert.ok((await me()).fin.bes.ay > 0);
  await se(() => {
    const p = window.__se.world().player,
      m = window.__se.minute();
    Object.assign(p.fin.bes, { mine: 1200, state: 300, fund: 1688.4, since: m - 1500 * 1440 });
    p.bills.gun = { who: ["muzeyyen", "sukran", "gulsum", "hacer", "nuri", "cansu", "cemil", "gulay", "songul"], k: 3, turn: 6, next: m + 5 * 1440, by: "muzeyyen", miss: 0 };
  });
  await leaf("birikim");
  await look("a nest", "birikim");
  // the gold day: asked about, sat through, hosted
  let asked = 0;
  for (const [id, what] of [["gun", "muzeyyen"], ["gunde", "sukran"], ["gunde", "sen"]]) {
    await shut();
    await se(([id, what]) => {
      const p = window.__se.world().player;
      p.fin.bank = 3000;
      if (id === "gun") p.bills.gun = null;
      else p.bills.gun ??= { who: ["muzeyyen", "sukran", "gulsum", "hacer", "nuri", "cansu", "cemil", "gulay", "songul"], k: 3, turn: 6, next: 0, by: "muzeyyen", miss: 0 };
      p.career.at = { k: "para", id, m: window.__se.minute(), what };
      window.__se.open("mesai");
    }, [id, what]);
    assert.ok((await page.locator("#panel .an [data-w]").count()) >= 2);
    await look(`the gold day: ${id} ${what}`, `gun-${id}-${what}`, SMALL);
    await page.locator("#panel .an [data-w]").first().tap();
    await page.waitForTimeout(160);
    await look(`the gold day, answered: ${id} ${what}`, "", SMALL);
    asked++;
    await se(() => Object.assign(window.__se.world().player, { held: null, sleepUntil: 0 }));
  }
  report.asked = asked;

  // ---- the coin ----
  await to(on(2018, 1, 20), { bank: 5000, coin: undefined, icra: null });
  await leaf("mangir");
  await look("a coin, before one has any", "", SMALL);
  const buy = await se(() => [...document.querySelectorAll('#panel [data-ph^="mangiral:"]')].at(1).dataset.ph);
  assert.match(await press(buy), /MNGR aldın/);
  await leaf("mangir");
  await look("a coin", "mangir");
  await press("mangirkasa");
  assert.ok((await me()).fin.coin.cold > 0);
  await press("mangirsat:0.5");
  await to(on(2021, 4, 23));
  await leaf("mangir");
  assert.match(await page.textContent("#panel"), /açılmadı/);
  await look("the morning it did not open", "batti", SMALL);

  // ---- and what has a date is in the agenda ----
  await to(on(2024, 6, 12), { bank: 40 });
  await se(() => {
    const p = window.__se.world().player,
      m = window.__se.minute();
    p.bills.due = [{ k: "su", sum: 31.2, m, by: m + 8 * 1440 }];
    p.fin.card = { limit: 4000, open: 120, owed: 1890.4, min: 567.12, by: m + 6 * 1440, next: m + 12 * 1440, miss: 1, how: "yok", taksit: [], since: m - 4e5 };
    window.__se.phone("ajanda");
  });
  assert.match(await page.textContent("#panel"), /Su faturası[\s\S]*Kart ekstresi|Kart ekstresi[\s\S]*Su faturası/);
  await look("the agenda", "ajanda");
  await se(() => window.__se.phone("home"));
  await look("a badge on the bank", "", SMALL);
  await leaf("kart");
  await look("a card in 2024", "", SMALL);

  report.looked = looked;
  report.problems = problems.slice(0, 12);
  report.errors = errs;
  await ctx.close();
  assert.deepEqual(problems, [], problems.slice(0, 6).join(" | "));
  assert.deepEqual(errs, []);
  return report;
}
