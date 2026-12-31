// A cellar, a hoop, a cup, a road, the water, the fair and the snow, with a finger: run by bot.mjs and tour.mjs. Every question of them with its picture, the
// pages of the counters on the smallest screens; each of the seven games begun with a finger or with the keys and played to its end; a name written down
// for a cup and three evenings of it; somebody asked to the grass over the telephone and an hour of it; a man of snow that is seen in the street. The words
// are read by tests/oyun.test.ts and su.test.ts.
import assert from "node:assert/strict";
import { join } from "node:path";
import { BILARDOCU, KUPA, LAF, YOL } from "../../src/games/social-engine/world/play/oyun.ts";
import { CIMENDE, SANDALDA } from "../../src/games/social-engine/world/play/su.ts";
import { SIZES, audit } from "./phone.mjs";
import { life } from "./road.mjs";
import { misread } from "./worst.mjs";

const SMALL = [[320, 568], [667, 375]],
  DAY = 1440,
  CELLAR = [77.3, 10.2],
  empty = { plan: null, gordu: {}, kitap: [], okudu: [], bilir: {}, paket: [], verdi: {}, f: {} },
  // `lafGun`: nobody at the next table has anything to say while something else is being looked at
  fresh = { bil: [], pota: [], yaris: 0, rekor: {}, kupa: [], tur: null, yuz: 0, kar: null, f: { lafGun: 1e6 } },
  // day 0 is a Tuesday, 18 April 2017
  date = (d) => new Date(Date.UTC(2017, 3, 18 + d)),
  first = (from, want) => {
    for (let d = from; ; d++) if (want(date(d))) return d;
  };

export async function disChecks(browser, base, out) {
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
      if (picture) await page.screenshot({ path: join(out, `dis-${picture}.png`) });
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
      await se(([m, at, more, empty, fresh]) => {
        const w = window.__se.world(),
          p = w.player,
          d = Math.floor(m / 1440);
        w.tick = (m - 300) * 20 - 4;
        delete w.eco.lev;
        w.over = w.toast = w.chase = null;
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
        for (const k of ["idmanDay", "sokSor", "sokGece", "denizDay"]) p.done[k] = -9;
        p.closet.kir = 0;
        p.gezi = structuredClone(empty);
        p.dis = structuredClone(fresh);
        Object.assign(p, structuredClone(more));
      }, [m, at, more, empty, fresh]);
      // the minute that was set, not one more than whatever is read after it: something may come up in it and hold the clock
      await page.waitForFunction((m) => window.__se.minute() >= m, m, { timeout: 20000 });
    },
    /** What has come up, put there by hand and looked at. */
    scene = async (k, id, what, picture = "", plan = null) => {
      const text = await se(([k, id, what, plan]) => {
        const p = window.__se.world().player;
        if (plan) p.gezi.plan = { m: window.__se.minute(), st: "icinde", adim: 1, ...plan };
        p.career.at = { k, id, m: window.__se.minute(), what, step: 0, score: 1 };
        window.__se.open("mesai");
        return document.querySelector("#panel").textContent;
      }, [k, id, what, plan]);
      assert.doesNotMatch(text, /[{}]|undefined|NaN/, `${id}: ${text.slice(0, 200)}`);
      assert.ok(text.length > 60, id);
      assert.ok(await page.locator("#panel .an-sahne").count(), `${id}: it has a picture`);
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
    },
    /** One of the seven: begun by whoever knows, for `long` seconds, with a finger on the buttons or with the keys; then it goes on by itself to its end. */
    play = async (cls, how, picture = "", long = 5) => {
      await page.waitForSelector(`#panel .el-${cls}`);
      if (how === "finger") await look(`${cls}, before it begins`, `${cls}-once`);
      await page.locator('#panel [data-el="basla"]').tap();
      const held = [],
        end = Date.now() + 60000,
        finger = async (i, down) => se(([i, down]) => {
          const b = document.querySelector(`#panel [data-el="${i}"]`);
          if (!b) return;
          b.dispatchEvent(new PointerEvent(down ? "pointerdown" : "pointerup", { bubbles: true, cancelable: true, pointerId: 40 + i, pointerType: "touch", isPrimary: true }));
        }, [i, down]);
      let keys = [],
        heard = false;
      const was = await se(() => JSON.stringify({ ...window.__se.el().s, t: 0 }));
      for (;;) {
        const d = await se(() => {
          const q = window.__se.el();
          return q && { t: q.s.t, tut: q.ister.tut, vur: q.ister.vur, keys: q.keys };
        });
        if (!d) return assert.fail(`${cls} is over before it has begun`);
        assert.ok(Date.now() < end, `${cls}: nothing happens`);
        keys = d.keys;
        for (let i = 0; i < d.keys.length; i++) {
          const want = !!d.tut[i];
          if (want !== !!held[i]) {
            held[i] = want;
            if (how === "keys") await page.keyboard[want ? "down" : "up"](d.keys[i]);
            else await finger(i, want);
          }
          if (!d.vur[i]) continue;
          if (how === "keys") await page.keyboard.press(d.keys[i]);
          else {
            await finger(i, true);
            await finger(i, false);
          }
        }
        heard ||= (await se(() => JSON.stringify({ ...window.__se.el()?.s, t: 0 }))) !== was;
        if (d.t > long && heard) break;
      }
      if (picture) await page.screenshot({ path: join(out, `dis-${picture}.png`) });
      for (const [i, on] of held.entries()) if (on) await (how === "keys" ? page.keyboard.up(keys[i]) : finger(i, false)).catch(() => undefined);
      await se(() => window.__se.elKendi());
      await page.waitForFunction(() => !window.__se.el(), null, { timeout: 60000 });
      await page.waitForTimeout(200);
    };

  // ---- everything that can come up ----
  const may = first(50, (q) => q.getUTCDay() === 3 && q.getUTCMonth() === 5); // a Thursday in June
  await to(may * DAY + 16 * 60, CELLAR, { dis: { ...fresh, bil: ["emre"] } });
  for (const s of LAF) await scene("dis", `laf:${s.id}`, s.need, `laf-${s.id}`);
  for (const d of [0, 1, 2]) await scene("dis", `dalis:${d}`, "deniz", `dalis-${d}`);
  await scene("dis", "yuzuk:muzeyyen", "deniz", "yuzuk");
  await scene("dis", "firtina", "deniz", "firtina");
  await scene("dis", "carpan:elif", "luna", "carpan");
  await scene("dis", "top:riza", "kar", "top");
  for (const id of ["tavla", "bilardo", "saha"]) for (const n of [0, 1, 2]) {
    await se(([id, n]) => (window.__se.world().player.dis.tur = { id, n, m: window.__se.minute(), el: id === "saha" ? ["Selvi Spor", "Çarşı Karması", "Kaleci Aranıyor"] : window.__se.world().npcs.slice(4, 7).map((q) => q.title) }), [id, n]);
    await scene("dis", "kup", "kupa", n === 1 ? "" : `kupa-${id}-${n}`);
  }
  for (const [k, all] of [["piknik", CIMENDE], ["sandal", SANDALDA]]) for (const [i, l] of all.entries()) for (const [j, s] of l.entries()) await scene("aks", `gez:${k}:${i}:${s.id}`, "gezi", j ? "" : `${k}-${i}`, { k, id: k, who: "elif" });
  report.met = met;

  // ---- fourteen steps down again, to other lamps: two tables, two machines, four screens ----
  const cup = first(56, (q) => q.getUTCMonth() % 3 === 0 && q.getUTCDate() === 4); // July: the green table's month (sim/play/oyun.ts: kupaAy)
  await to(cup * DAY + 14 * 60, CELLAR);
  await enter("jeton", /Jeton Oyun Salonu[\s\S]*Bilgisayarlar/);
  await look("the cellar, from the stairs", "jeton");
  for (const [how, day] of [["finger", 1], ["keys", 2]]) {
    await to((cup + day) * DAY + 14 * 60, CELLAR);
    await counter("jeton");
    await press("bilardo");
    await play("bilardo", how, how === "finger" ? "bilardo" : "", 6);
    const got = await se(() => [window.__se.world().player.held, window.__se.world().player.done.bilardo, window.__se.world().toast?.text ?? ""]);
    assert.ok(got[0] === "oyun" && got[1] >= 1, `${how}: ${JSON.stringify(got).slice(0, 300)}`);
    assert.ok([BILARDOCU[0].oldu, BILARDOCU[0].olmadi].some((t) => got[2].includes(t)), "somebody says something about it");
  }
  await to((cup + 3) * DAY + 14 * 60, CELLAR);
  for (const id of ["vapur", "tirtil"]) {
    await counter("jeton");
    await press(id);
    await play(id, id === "vapur" ? "finger" : "keys", id, 6);
    const best = await se((id) => window.__se.world().player.dis.rekor[id] ?? 0, id);
    assert.ok(best >= 8 && best === Math.round(best), `${id}: ${best}`);
    await se(() => Object.assign(window.__se.world().player, { held: null, sleepUntil: 0 }));
  }
  // whoever would rather not
  await counter("jeton");
  await press("vapur");
  await page.waitForSelector("#panel .el-vapur");
  await page.locator('#panel [data-el="dur"]').tap();
  await page.waitForTimeout(150);
  assert.ok(await se(() => !window.__se.el() && window.__se.world().player.done.jeton >= 3));
  await press("net:is");
  assert.ok(await se(() => window.__se.world().player.dis.f.cv > window.__se.minute()));

  // ---- at home, under the television ----
  await to((cup + 4) * DAY + 20 * 60, [11.5, 7.5]);
  await se(() => {
    const p = window.__se.world().player;
    if (!p.house.items.some((i) => i.k === "konsol")) p.house.items.push({ id: 977, k: "konsol", x: 10, y: 5 });
    p.house.rev = (p.house.rev ?? 0) + 1;
  });
  await counter("konsol");
  await look("a console at home", "konsol", SMALL);

  // ---- a hoop on a Saturday morning ----
  const saturday = first(cup + 5, (q) => q.getUTCDay() === 6);
  await to(saturday * DAY + 11 * 60, [93.5, 15.6]);
  await enter("pota", /Selvili Potası[\s\S]*Teke tek[\s\S]*Cumartesi takımı/);
  await look("the hoop", "pota");
  await press("teke");
  await play("basket", "finger", "basket", 5);
  assert.ok(await se(() => window.__se.world().player.held === "pota" && window.__se.world().player.done.teke === 1));

  // ---- a cup: a name on a slate, a door at eight, three evenings ----
  await to(cup * DAY + 15 * 60, CELLAR);
  await counter("jeton");
  await press("kupayaz");
  const tur = await se(() => window.__se.world().player.dis.tur);
  assert.ok(tur?.id === "bilardo" && tur.el.length === 3, JSON.stringify(tur));
  await look("a name on the slate", "kupa-yazildi", SMALL);
  for (let n = 0; n < 3; n++) {
    await shut();
    await se((m) => {
      const w = window.__se.world(),
        p = w.player;
      Object.assign(p, { held: null, sleepUntil: 0, energy: 95, x: 77.3, y: 10.4 });
      window.__sus();
      w.tick = (m - 10 - 300) * 20;
    }, await se(() => window.__se.world().player.dis.tur.m));
    await page.waitForFunction(() => /Maçına çık/.test(window.__se.target()?.label ?? ""), null, { timeout: 20000 });
    if (!n) await look("a door with an hour", "kupa-kapi", [[390, 844], [844, 390]]);
    await page.locator("#prompt").tap();
    await page.waitForSelector("#panel .an-yol", { timeout: 8000 });
    assert.match(await page.textContent("#panel"), new RegExp(KUPA.bilardo.ad));
    // with one's own stick
    await page.locator('#panel [data-w="yol:e"]').tap();
    await page.waitForSelector("#panel .el-bilardo");
    await page.locator('#panel [data-el="basla"]').tap();
    await se(() => window.__se.elKendi());
    await page.waitForFunction(() => !window.__se.el(), null, { timeout: 60000 });
    await page.waitForSelector('#panel [data-w="kapat"]', { timeout: 8000 });
    if (n === 2) await look("what comes of it", "kupa-son", SMALL);
    await page.locator('#panel [data-w="kapat"]').tap();
    const on = await se(() => [window.__se.world().player.dis.tur, window.__se.world().player.dis.kupa.length]);
    if (n < 2 && !on[0]) {
      // beaten, as anybody may be: the slate is written on again for the evening after
      await se(([t, n]) => (window.__se.world().player.dis.tur = { ...t, n: n + 1, m: t.m + (n + 1) * 2 * 1440 }), [tur, n]);
    }
  }
  assert.equal(await se(() => window.__se.world().player.dis.kupa.length), 1, "a cup, or a chocolate");

  // ---- a road at one in the morning ----
  const night = first(cup, (q) => q.getUTCDay() === 6 && q.getUTCDate() > new Date(Date.UTC(q.getUTCFullYear(), q.getUTCMonth() + 1, 0)).getUTCDate() - 7); // the last Saturday of a month
  await to(night * DAY + 23 * 60, [111.5, 24.9]);
  await se(() => {
    const w = window.__se.world(),
      p = w.player;
    p.cars = [{ id: 71, k: "araba", x: p.x + 2, y: p.y, a: 0, v: 0, fuel: 0.9, cond: 90, col: 1, how: "own", tax: 1e9 }];
  });
  assert.match(await counter("bulusma"), new RegExp(YOL.label));
  await look("the open bonnets, and a road", "yaris-kapi");
  await press("yaris");
  await play("yaris", "finger", "yaris", 6);
  const race = await se(() => [window.__se.world().player.done.yaris, window.__se.world().player.cars[0].cond]);
  assert.ok(race[0] === 1 && race[1] < 90, JSON.stringify(race));

  // ---- the water ----
  let day = first(cup, (q) => q.getUTCDate() === 12);
  // the first calm day from there on: the sea is settled by the seed (sim/play/sea.ts)
  for (let i = 0; i < 12; i++, day++) {
    await to(day * DAY + 11 * 60, [30.5, 15.5]);
    if (!/dalga var/.test(await counter("deniz"))) break;
  }
  await look("the steps: how far, a towel", "deniz");
  await press("kulac");
  await play("kulac", "finger", "kulac", 6);
  assert.ok(await se(() => window.__se.world().player.held === "deniz" && window.__se.world().player.done.deniz >= 1));
  await to(day * DAY + 11 * 60, [98.7, 30.1]);
  await page.waitForFunction(() => window.__se.target()?.id === "sandal", null, { timeout: 6000 });
  await counter("sandal");
  await look("three boats", "sandal");
  await press("kurek");
  await play("kurek", "keys", "kurek", 6);
  assert.ok(await se(() => window.__se.world().player.held === "deniz" && window.__se.world().player.done.kurek === 1));
  await to(day * DAY + 13 * 60, [30.5, 15.5]);
  assert.match(await counter("sikkale"), /Kulenin dibi/);
  await press("dalis");
  await page.waitForSelector("#panel .an-yol", { timeout: 8000 });
  await look("three metres down", "", SMALL);
  await page.locator('#panel [data-w="yol:1"]').tap();
  await page.waitForTimeout(200);
  assert.ok(await se(() => window.__se.world().player.done.dalis >= 1));

  // ---- somebody asked to the grass, over the telephone, and the hour of it ----
  await to(first(cup, (q) => q.getUTCDay() === 5) * DAY + 17 * 60, [53.6, 23.2]);
  await se(() => {
    const w = window.__se.world(),
      p = w.player;
    p.phone.plan = p.phone.until = 1e12;
    if (!p.phone.who.includes("elif")) p.phone.who.push("elif");
    w.npcs.find((q) => q.id === "elif").rel.player = 95;
  });
  assert.match(await counter("program"), /Dışarıda, iki kişi/);
  await look("what else there is this week", "disarida");
  await press("sec:91");
  await look("and with whom", "disarida-kim", SMALL);
  for (let i = 0; i < 6 && !(await se(() => window.__se.world().player.gezi.plan)); i++) {
    await se(() => {
      const g = window.__se.world().player.gezi;
      delete g.f["d:elif"];
      g.f.sec = 91;
    });
    await counter("program");
    await press("davet:91:elif");
  }
  const plan = await se(() => window.__se.world().player.gezi.plan);
  assert.ok(plan?.who === "elif" && plan.k === "piknik", JSON.stringify(plan));
  await shut();
  await se((m) => {
    const w = window.__se.world();
    w.tick = (m - 34 - 300) * 20;
    w.weather = { kind: "clear", from: 0, to: 0 };
    Object.assign(w.npcs.find((q) => q.id === "elif"), { hidden: null, x: 54.6, y: 23, path: [], pi: 0, goal: null, act: { type: "idle", until: m + 20 } });
  }, plan.m);
  // (she waits at the gate; whoever comes when she has gone in goes in alone, and that is another picnic)
  const label = () => se(() => window.__se.target()?.label ?? ""),
    girer = /İçeri girin|Örtüyü ser/;
  await page.waitForFunction(() => /İçeri girin|Örtüyü ser/.test(window.__se.target()?.label ?? ""), null, { timeout: 60000 }).catch(() => undefined);
  assert.match(await label(), girer, await se(() => {
    const w = window.__se.world(), p = w.player;
    return JSON.stringify([p.gezi.plan, window.__se.minute(), p.career.at, w.convo?.npc, p.held, p.sleepUntil, w.toast?.text]);
  }));
  await page.locator("#prompt").tap();
  await se(() => window.__se.sakin(false)); // what comes up on the blanket comes by itself
  let asked = 0;
  for (let end = Date.now() + 240000; Date.now() < end && (await se(() => !!window.__se.world().player.gezi.plan || !!window.__se.world().player.career.at)); ) {
    const way = page.locator("#panel .an-yol [data-w^='yol:']").first(),
      shutIt = page.locator("#panel [data-w='kapat']").first();
    if (await way.count()) {
      asked++;
      await way.tap();
    } else if (await shutIt.count()) await shutIt.tap();
    else await se(() => {
      const w = window.__se.world();
      // a few minutes at a time: whoever jumps to the end jumps over whatever was to be asked on the way
      if (w.player.sleepUntil > window.__se.minute() + 5) w.tick += 3 * 20;
    });
    await page.waitForTimeout(160);
  }
  await se(() => window.__se.sakin(true));
  assert.ok(asked >= 3 && (await se(() => window.__se.world().player.done.piknik)) === 1, String(asked));

  // ---- two weeks of lamps ----
  const fair = first(cup, (q) => q.getUTCMonth() === 6 && q.getUTCDate() === 25);
  await to(fair * DAY + 21 * 60, [94.5, 21.6]);
  await page.waitForFunction(() => window.__se.target()?.id === "luna", null, { timeout: 6000 });
  await look("lamps on the market place", "luna", [[390, 844], [844, 390], [1280, 800]]);
  await counter("luna");
  await look("what there is to ride", "luna-gise");
  await press("donme");
  assert.ok(await se(() => window.__se.world().player.done.luna === 1));
  await press("balon");
  await page.waitForSelector("#panel .el-nisan");
  await page.locator('#panel [data-el="dur"]').tap();
  await page.waitForTimeout(150);
  assert.ok(await se(() => window.__se.world().player.done.balon > 0));

  // ---- and when it has snowed ----
  const snow = first(fair, (q) => q.getUTCMonth() === 0 && q.getUTCDate() === 16);
  await to(snow * DAY + 13 * 60, [27.6, 18.1]);
  await page.waitForFunction(() => window.__se.target()?.id === "kar", null, { timeout: 6000 });
  await counter("kar");
  await look("gloves", "kar", SMALL);
  await press("adam");
  await shut();
  await se(() => {
    const w = window.__se.world();
    w.player.held = null;
    w.player.sleepUntil = 0;
    w.player.dis.kar.m -= 1500;
  });
  await page.waitForTimeout(300);
  await look("a man of snow on the square", "kardan", [[390, 844], [844, 390]]);

  await ctx.close();
  assert.deepEqual([...new Set(problems)].slice(0, 12), [], "what stood wrong");
  assert.deepEqual(errs, []);
  return { ...report, looked, problems, errors: errs };
}
