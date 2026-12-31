// What the street gets up to by itself, small work at both ends of a day, and a journey, with a finger: run by bot.mjs and tour.mjs. Every one of the
// eighteen things in the street as it stands there and as it asks, every door at six in the morning and every bin at midnight, all fourteen places; somebody
// who runs is caught, a heart is kept going with one's own two hands, a bundle and a cart are taken, a booklet is asked for, a ticket is bought and used.
// The words are read by tests/olay.test.ts, ufak.test.ts and yol.test.ts.
import assert from "node:assert/strict";
import { join } from "node:path";
import { OLAYLAR } from "../../src/games/social-engine/world/people/olay.ts";
import { COPTE, KAPIDA } from "../../src/games/social-engine/world/work/ufak.ts";
import { YERLER, YOLDA } from "../../src/games/social-engine/world/play/yol.ts";
import { SIZES, audit } from "./phone.mjs";
import { life } from "./road.mjs";
import { misread } from "./worst.mjs";

const SMALL = [[320, 568], [667, 375]],
  DAY = 1440,
  // day 0 is a Tuesday, 18 April 2017
  date = (d) => new Date(Date.UTC(2017, 3, 18 + d)),
  first = (from, want) => {
    for (let d = from; ; d++) if (want(date(d))) return d;
  };

export async function yolChecks(browser, base, out) {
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
      if (picture) await page.screenshot({ path: join(out, `yol-${picture}.png`) });
    },
    shut = async () => {
      for (let i = 0; i < 4 && (await page.locator("#panel").isVisible()); i++) {
        await page.keyboard.press("Escape");
        await page.waitForTimeout(80);
      }
    },
    /** To another minute, standing somewhere, with nobody and nothing in the way. */
    to = async (m, at, more = {}) => {
      await se(() => {
        const w = window.__se.world();
        w.player.career.at = null;
        w.convo = w.fight = w.chase = null;
        if (document.querySelector("#panel .an") && !document.querySelector("#panel").hidden) window.__se.open("mesai");
      });
      await shut();
      await se(([m, at, more]) => {
        const w = window.__se.world(),
          p = w.player,
          d = Math.floor(m / 1440);
        w.tick = (m - 300) * 20 - 4;
        delete w.eco.lev;
        w.over = w.toast = w.chase = w.olay = null;
        w.weather = { kind: "clear", from: 0, to: 0 };
        for (const n of w.npcs) Object.assign(n, { hidden: n.home, path: [], pi: 0, goal: null, tram: null });
        Object.assign(p, { held: null, sleepUntil: 0, seat: null, on: null, hunger: 30, energy: 95, money: 900, cold: 0, x: at[0], y: at[1] });
        Object.assign(p.stats, { saglik: 90, moral: 60, guc: 50 });
        Object.assign(p.rent, { owed: 0, due: m + 90000 });
        p.law.heat = 0;
        p.body.alkol = 0;
        window.__sus();
        if (p.bills) Object.assign(p.bills, { due: [], cut: {} });
        p.service.st = "yapti";
        p.done.adim = 1;
        p.done.restDay = d;
        p.closet.kir = 0;
        p.phone.gig = null;
        p.yol = undefined;
        p.sok = { next: 1e6, son: {}, dost: [], f: {} };
        Object.assign(p, structuredClone(more));
      }, [m, at, more]);
      await page.waitForFunction((m) => window.__se.minute() >= m, m, { timeout: 20000 });
    },
    /** What has come up, put there by hand and looked at. */
    scene = async (id, picture = "", sizes = SMALL) => {
      const text = await se((id) => {
        const p = window.__se.world().player;
        p.career.at = { k: "dis", id, m: window.__se.minute(), what: "sokak", step: 0, score: 1 };
        window.__se.open("mesai");
        return document.querySelector("#panel").textContent;
      }, id);
      assert.doesNotMatch(text, /[{}]|undefined|NaN/, `${id}: ${text.slice(0, 200)}`);
      assert.ok(text.length > 60, id);
      assert.ok(await page.locator("#panel .an-sahne").count(), `${id}: it has a picture`);
      await look(id, picture, sizes);
      met++;
    },
    counter = async (id) => {
      await se((a) => window.__se.open(`svc:${a}`), id);
      await page.waitForTimeout(120);
      const t = await page.textContent("#panel");
      assert.doesNotMatch(t, /[{}]|undefined|NaN/, id);
      return t;
    },
    /** Through the button under the thumb, as anybody goes in. */
    enter = async (id, says) => {
      for (let i = 0; i < 3; i++) {
        await page.waitForFunction((id) => window.__se.target()?.id === id, id, { timeout: 9000 });
        await page.locator("#prompt").tap();
        if (await page.waitForFunction((says) => new RegExp(says).test(document.querySelector("#panel").textContent), says.source, { timeout: 4000 }).then(() => true, () => false)) return;
      }
      assert.match(await page.textContent("#panel"), says);
    },
    press = async (id) => {
      await page.locator(`#panel [data-svc="${id}"]`).first().tap();
      await page.waitForTimeout(130);
    };

  // ---- eighteen things that happen by themselves ----
  const may = first(20, (q) => q.getUTCDay() === 5 && q.getUTCMonth() === 5); // a Friday in June
  for (const o of OLAYLAR) {
    const [x, y] = o.yer[0],
      hour = o.saat[0] <= 13 * 60 && o.saat[1] > 14 * 60 ? 13 * 60 : o.saat[0] + 40;
    await to(may * DAY + hour, [x - 3.4, y + (y < 13 ? 0.4 : 0.9)]);
    await se(([id, x, y]) => {
      const w = window.__se.world(),
        m = window.__se.minute();
      w.olay = { id, x, y, m, until: m + 60, st: "var", gor: m };
    }, [o.id, x, y]);
    await page.waitForTimeout(260);
    // as it stands in the street, on a telephone and on a wide screen
    await look(`${o.id}, in the street`, `sokak-${o.id}`, [[390, 844], [844, 390]]);
    for (const i of o.adim.keys()) await scene(`olay:${o.id}:${i}`, i ? `olay-${o.id}-${i}` : `olay-${o.id}`);
    if (o.sonra) await scene(`dost:${o.id}`, `dost-${o.id}`);
  }
  // up to it with the button; and whoever has been called comes with a light on the roof
  await to(may * DAY + 13 * 60, [44.6, 11.9]);
  await se(() => {
    const w = window.__se.world(),
      m = window.__se.minute();
    w.olay = { id: "kurye", x: 46, y: 11.6, m, until: m + 60, st: "var", gor: m };
  });
  await page.waitForFunction(() => window.__se.target()?.id === "olay", null, { timeout: 9000 });
  await page.locator("#prompt").tap();
  await page.waitForSelector("#panel .an-yol", { timeout: 8000 });
  await page.locator('#panel [data-w="yol:0"]').tap();
  await page.waitForSelector('#panel [data-w="kapat"]', { timeout: 8000 });
  await look("what came of it", "olay-son", SMALL);
  await page.locator('#panel [data-w="kapat"]').tap();
  await page.waitForTimeout(260);
  const came = await se(() => [window.__se.world().olay?.arac, window.__se.world().player.done.yardim, window.__se.world().player.sok.f.kart]);
  assert.deepEqual(came, ["ambulans", 1, 1]);
  await page.screenshot({ path: join(out, "yol-ambulans.png") });

  // ---- somebody runs with a bag, and is run after ----
  await to(may * DAY + 14 * 60, [36.4, 11.6]);
  await se(() => {
    const w = window.__se.world(),
      m = window.__se.minute();
    w.olay = { id: "kapkac", x: 41.5, y: 11.4, m, until: m + 30, st: "var" };
  });
  await se(() => window.__se.sakin(false)); // whoever is caught turns round without being asked
  await page.waitForFunction(() => window.__se.world().olay?.st === "kac", null, { timeout: 9000 });
  const from = await se(() => window.__se.world().olay.kx);
  await page.waitForFunction((x) => Math.abs((window.__se.world().olay?.kx ?? x) - x) > 2, from, { timeout: 9000 });
  await page.screenshot({ path: join(out, "yol-kovala.png") });
  await se(() => {
    const w = window.__se.world();
    Object.assign(w.player, { x: w.olay.kx, y: w.olay.ky });
  });
  await page.waitForSelector("#panel .an-yol", { timeout: 9000 });
  assert.match(await page.textContent("#panel"), /çanta/i);
  assert.equal(await se(() => window.__se.world().player.done.yakaladi), 1);
  await se(() => window.__se.sakin(true));

  // ---- a heart, with one's own two hands ----
  for (const how of ["finger", "keys"]) {
    await to(may * DAY + (how === "keys" ? 16 : 15) * 60, [30, 11.3]);
    await se(() => {
      const w = window.__se.world(),
        m = window.__se.minute();
      w.olay = { id: "kalp", x: 31.5, y: 10.8, m, until: m + 14, st: "var", gor: m };
      w.player.career.at = { k: "dis", id: "olay:kalp:0", m, what: "sokak", step: 0, score: 1 };
      window.__se.open("mesai");
    });
    await page.locator('#panel [data-w="yol:e"]').tap();
    await page.waitForSelector("#panel .el-masaj");
    if (how === "finger") await look("two hands, before it begins", "masaj-once");
    await page.locator('#panel [data-el="basla"]').tap();
    let on = false;
    const end = Date.now() + 40000;
    for (;;) {
      const d = await se(() => {
        const q = window.__se.el();
        return q && { t: q.s.t, tut: !!q.ister.tut[0], keys: q.keys, n: q.s.basi.length };
      });
      assert.ok(d && Date.now() < end, "it goes on while it is pressed");
      if (d.tut !== on) {
        on = d.tut;
        if (how === "keys") await page.keyboard[on ? "down" : "up"](d.keys[0]);
        else await se((on) => document.querySelector('#panel [data-el="0"]').dispatchEvent(new PointerEvent(on ? "pointerdown" : "pointerup", { bubbles: true, cancelable: true, pointerId: 41, pointerType: "touch", isPrimary: true })), on);
      }
      if (d.n >= 7) break;
    }
    if (how === "finger") await page.screenshot({ path: join(out, "yol-masaj.png") });
    if (on) await (how === "keys" ? page.keyboard.up("Space") : se(() => document.querySelector('#panel [data-el="0"]')?.dispatchEvent(new PointerEvent("pointerup", { bubbles: true, cancelable: true, pointerId: 41, pointerType: "touch", isPrimary: true })))).catch(() => undefined);
    await se(() => window.__se.elKendi());
    await page.waitForFunction(() => !window.__se.el(), null, { timeout: 60000 });
    await page.waitForSelector('#panel [data-w="kapat"]', { timeout: 8000 });
    assert.equal(await se(() => window.__se.world().olay?.st), "son", how);
    await page.locator('#panel [data-w="kapat"]').tap();
  }

  // ---- before it is light ----
  await to((may + 1) * DAY + 5 * 60 + 12, [19.4, 10.6]);
  await enter("deste", /Sekiz kapı/);
  await look("a bundle", "deste");
  await press("al:0");
  assert.equal(await se(() => window.__se.world().player.phone.gig?.kind), "gazete");
  await shut();
  const door = await se(() => window.__se.world().player.phone.gig.stops[0]);
  await se(([x, y]) => Object.assign(window.__se.world().player, { x, y }), [door.x, door.y]);
  await page.waitForFunction(() => /Gazeteyi bırak/.test(window.__se.target()?.label ?? ""), null, { timeout: 9000 });
  await look("a door at a quarter past five", "deste-kapi", [[390, 844], [844, 390]]);
  await page.locator("#prompt").tap();
  await page.waitForFunction(() => window.__se.world().player.phone.gig?.at === 1 || window.__se.world().player.career.at, null, { timeout: 9000 });
  for (const s of KAPIDA) await scene(`kapida:${s.id}:songul`, `kapida-${s.id}`);

  // ---- a cart ----
  await to((may + 1) * DAY + 21 * 60, [66.6, 4.2]);
  await enter("hurda", /Cabbar/);
  await look("Cabbar's yard", "hurda");
  await press("al");
  assert.ok(await se(() => window.__se.world().player.sok.cek), "a cart in one's hands");
  await shut();
  // one bin in ten is empty of an evening, and then the cart stays empty and the bin is not offered again: on to the next one
  let full = false;
  for (const [x, y] of [[63.4, 13.6], [50.4, 14.2], [41.2, 14.2], [84.4, 14.2], [98.8, 23.6]]) {
    await se(([x, y]) => Object.assign(window.__se.world().player, { x, y, held: null, sleepUntil: 0 }), [x, y]);
    await page.waitForFunction(() => window.__se.target()?.id?.startsWith("cop:"), null, { timeout: 9000 });
    if (x === 63.4) await look("a bin, a cart", "cekcek", [[390, 844], [844, 390]]);
    const had = await se(() => window.__se.world().player.sok.cek.had.length);
    await page.locator("#prompt").tap();
    await page.waitForFunction((n) => window.__se.world().player.sok.cek.had.length === n + 1, had, { timeout: 9000 });
    if ((full = await se(() => Object.keys(window.__se.world().player.sok.cek.kg).length > 0 || !!window.__se.world().player.career.at))) break;
    assert.notEqual(await se(() => window.__se.target()?.id), "cop:4", "an emptied bin is not offered twice");
  }
  assert.ok(full, "five empty bins in a row");
  for (const s of COPTE) await scene(`copte:${s.id}:0`, `copte-${s.id}`);
  await se(() => {
    const w = window.__se.world();
    w.player.career.at = null;
    Object.assign(w.player, { held: null, sleepUntil: 0 });
  });
  assert.match(await counter("hurda"), /kg/);
  await look("what it comes to", "hurda-kilo", SMALL);

  // ---- fourteen places, and the way there ----
  const week = { pas: 1e9, vize: 1e9, bas: null, gitti: {}, posta: [], f: {}, soz: null };
  for (const y of YERLER) {
    await to((may + 3) * DAY + 13 * 60, [119.2, 10.4], { yol: { ...week, at: { yer: y.id, kim: ["elif"], ne: "otobus", m: (may + 2) * DAY, until: (may + 6) * DAY, adim: 9, had: [], next: 1e9, hal: 0, kart: [], anahtar: "songul" } } });
    for (const s of y.sahne) await scene(`yol:${s.id}`, `yer-${y.id}-${s.id}`);
  }
  for (const s of YOLDA) await scene(`yol:${s.id}`, `yolda-${s.id}`);
  await scene("yol:kart", "yolda-kart");

  // ---- a counter with a palm on it, a booklet, a ticket, and two days by a river ----
  await to((may - 1) * DAY + 11 * 60, [119.2, 10.2], { money: 6000 });
  await enter("acente", /Rüzgâr Turizm/);
  await look("the counter", "acente");
  await press("sec:1");
  await look("two days in Ağva", "acente-agva");
  await press("kes");
  const soz = await se(() => window.__se.world().player.yol?.soz);
  assert.ok(soz?.yer === "agva", JSON.stringify(soz));
  await look("a ticket", "acente-bilet", SMALL);
  await shut();
  await se((m) => {
    const w = window.__se.world();
    window.__sus();
    Object.assign(w.player, { x: 119.2, y: 10.4, held: null, sleepUntil: 0 });
    w.tick = (m - 12 - 300) * 20;
  }, soz.m);
  await page.waitForFunction(() => /Yola çık/.test(window.__se.target()?.label ?? ""), null, { timeout: 12000 });
  await page.locator("#prompt").tap();
  await page.waitForSelector("#panel .an-yol", { timeout: 8000 });
  assert.match(await page.textContent("#panel"), /anahtar/i);
  await look("who gets the key", "anahtar");
  await page.locator('#panel [data-w="yol:0"]').tap();
  await page.waitForSelector('#panel [data-w="kapat"]', { timeout: 8000 });
  await page.locator('#panel [data-w="kapat"]').tap();
  await page.waitForFunction(() => !document.querySelector("#sleep-pic").hidden, null, { timeout: 9000 });
  assert.match(await page.textContent("#sleep-label"), /Ağva/);
  // (hours go by while one looks, and in a quiet life the first moment would go by with them: it waits until the looking is done)
  const ilk = await se(() => {
    const a = window.__se.world().player.yol.at,
      kept = [a.adim, a.next, a.sira];
    a.next = 1e9;
    delete a.sira;
    return kept;
  });
  assert.equal(ilk[0], 0, "nothing has been met yet");
  await look("while one is there", "uzakta");
  await se(([, next]) => {
    window.__se.sakin(false); // what is met on the road is met by itself
    window.__se.world().player.yol.at.next = next;
  }, ilk);
  let asked = 0;
  for (let end = Date.now() + 240000; Date.now() < end && (await se(() => !!window.__se.world().player.yol.at || !!window.__se.world().player.career.at)); ) {
    const way = page.locator("#panel .an-yol [data-w^='yol:']").first(),
      shutIt = page.locator("#panel [data-w='kapat']").first();
    if (await way.count()) {
      asked++;
      await way.tap();
    } else if (await shutIt.count()) await shutIt.tap();
    else await se(() => {
      const w = window.__se.world(),
        a = w.player.yol.at;
      if (!a || w.player.career.at) return;
      const m = window.__se.minute(),
        home = w.player.sleepUntil;
      // to the next moment's own hour, or home
      const next = a.adim < 3 ? (a.sira?.[1] ?? a.next) : home;
      if (next > m + 8) w.tick = (Math.min(next, home) - 6 - 300) * 20;
    });
    await page.waitForTimeout(160);
  }
  await se(() => window.__se.sakin(true));
  const home = await se(() => [window.__se.world().player.yol.gitti.agva > 0, window.__se.world().player.held, window.__se.world().player.done.kartpostal ?? 0]);
  assert.ok(asked >= 3 && home[0] && home[1] === null, JSON.stringify([asked, home]));

  // ---- a booklet at the police until the spring of 2018, at the registry after it; a Saturday over a doll ----
  await to((may - 1) * DAY + 11 * 60, [30.5, 15.5], { money: 3000 });
  assert.match(await counter("karakol"), /Pasaport/);
  await press("pas:10");
  assert.equal(await se(() => window.__se.world().player.yol?.bas?.k), "pasaport");
  await look("a booklet has been asked for", "pasaport", SMALL);
  await to((may + 1) * DAY + 13 * 60, [30.5, 15.5]);
  assert.match(await counter("saglik"), /Kursa otur/);
  await look("a Saturday course", "kurs", SMALL);
  await press("kurs112");
  assert.equal(await se(() => window.__se.world().player.done.ilkyardim), 1);

  await ctx.close();
  assert.deepEqual([...new Set(problems)].slice(0, 12), [], "what stood wrong");
  assert.deepEqual(errs, []);
  return { met, looked, problems, errors: errs };
}
