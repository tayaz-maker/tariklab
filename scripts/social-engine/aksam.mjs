// A body and an evening, with a finger: run by bot.mjs and tour.mjs. Every question of a cellar full of iron, of the corner of a ring, of the door and the
// floor of Sokhane, of a dark hall and of the pavement after it, each with its picture; the pages of the gym, the needle, the poster, the library and the
// gift shop; a bar, a floor, an arm and a sheet of paper played with a finger, with the keys and not at all; one whole evening from the poster to the last
// word on the pavement, a fight with a towel in it, a line on a neck that is seen in the street. The words are read by tests/gezi.test.ts and ring.test.ts.
import assert from "node:assert/strict";
import { join } from "node:path";
import { ARADA, KUTU, MOTIF, SAKAL, TIRNAK } from "../../src/games/social-engine/world/body/govde.ts";
import { ARMAGAN, FILMLER, KOMIKLER, GRUPLAR, OYUNLAR, PERDE, RAF, SOFRA } from "../../src/games/social-engine/world/play/gezi.ts";
import { KAPIDA, KOSE, PISTTE } from "../../src/games/social-engine/world/play/ring.ts";
import { SIZES, audit, parmak } from "./phone.mjs";
import { life } from "./road.mjs";
import { misread } from "./worst.mjs";

const SMALL = [[320, 568], [667, 375]],
  DAY = 1440,
  STREET = [30.5, 15.5],
  empty = { plan: null, gordu: {}, kitap: [], okudu: [], bilir: {}, paket: [], verdi: {}, f: {} },
  body = { uye: 0, prog: "kuvvet", hoca: 0, gun: [], n: 0, kon: 12, agri: 0, sakat: 0, k0: 72, sakal: null, tirnak: null, dovme: [], f: {} };

export async function aksamChecks(browser, base, out) {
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
      if (picture) await page.screenshot({ path: join(out, `aksam-${picture}.png`) });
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
      await se(([m, at, more, empty, body]) => {
        const w = window.__se.world(),
          p = w.player,
          d = Math.floor(m / 1440);
        w.tick = (m - 300) * 20 - 4;
        delete w.eco.lev;
        w.over = w.toast = w.chase = null;
        w.weather = { kind: "clear", from: 0, to: 0 };
        for (const n of w.npcs) Object.assign(n, { hidden: n.home, path: [], pi: 0, goal: null, tram: null });
        Object.assign(p, { held: null, sleepUntil: 0, seat: null, on: null, hunger: 30, energy: 90, money: 900, x: at[0], y: at[1] });
        Object.assign(p.stats, { saglik: 90, moral: 60, guc: 50 });
        Object.assign(p.rent, { owed: 0, due: m + 90000 });
        p.law.heat = 0;
        p.body.alkol = 0;
        window.__sus();
        if (p.bills) Object.assign(p.bills, { due: [], cut: {} });
        p.service.st = "yapti";
        p.done.adim = 1;
        p.done.restDay = d;
        for (const k of ["idmanDay", "sokSor", "sokGece", "sokDans", "kabin", "kutupDay", "okuDay"]) p.done[k] = -9;
        p.closet.kir = 0;
        p.ring = { basamak: 0, galip: 0, maglup: 0, bilek: [], nisan: 0, f: {} };
        p.gezi = structuredClone(empty);
        p.govde = structuredClone(body);
        Object.assign(p, structuredClone(more));
      }, [m, at, more, empty, body]);
      // the minute that was set, not one more than whatever is read after it: something may come up in it and hold the clock
      await page.waitForFunction((m) => window.__se.minute() >= m, m, { timeout: 20000 });
    },
    noon = (d) => d * DAY + 12 * 60,
    /** What has come up, put there by hand and looked at. */
    scene = async (id, what, picture = "", plan = null) => {
      const text = await se(([id, what, plan]) => {
        const p = window.__se.world().player;
        if (plan) p.gezi.plan = { m: window.__se.minute(), st: "icinde", adim: 1, ...plan };
        p.career.at = { k: "aks", id, m: window.__se.minute(), what, step: 0, score: 1 };
        window.__se.open("mesai");
        return document.querySelector("#panel").textContent;
      }, [id, what, plan]);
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
    press = async (id) => {
      await page.locator(`#panel [data-svc="${id}"]`).first().tap();
      await page.waitForTimeout(130);
    },
    /** One of the games, by whoever knows, with a finger on the buttons or with the keys. */
    play = async (how, picture = "", at = 4) => {
      await page.locator('#panel [data-el="basla"]').tap();
      if (how === "finger") {
        const over = se(parmak);
        if (picture) {
          await page.waitForFunction((at) => !(window.__se.el()?.s.t <= at), at, { timeout: 60000 });
          await page.screenshot({ path: join(out, `aksam-${picture}.png`) });
        }
        await over;
        return page.waitForTimeout(200);
      }
      const held = [],
        end = Date.now() + 240000;
      let snapped = !picture,
        keys = [];
      for (;;) {
        const d = await se(() => {
          const q = window.__se.el();
          return q && { t: q.s.t, tut: q.ister.tut, vur: q.ister.vur, keys: q.keys };
        });
        if (!d) break;
        assert.ok(Date.now() < end, "it goes on for ever");
        keys = d.keys;
        for (let i = 0; i < keys.length; i++) {
          if (!!d.tut[i] !== !!held[i]) {
            held[i] = !!d.tut[i];
            await page.keyboard[held[i] ? "down" : "up"](keys[i]);
          }
          if (d.vur[i]) await page.keyboard.press(keys[i]);
        }
        if (!snapped && d.t > at) {
          snapped = true;
          await page.screenshot({ path: join(out, `aksam-${picture}.png`) });
        }
      }
      for (const [i, on] of held.entries()) if (on) await page.keyboard.up(keys[i]).catch(() => undefined);
      await page.waitForTimeout(200);
    };

  // ---- everything that can come up ----
  await to(noon(48) + 8 * 60, STREET);
  for (const s of [...ARADA, ...KUTU]) await scene(`salon:${s.id}`, "salon", ["yirmi", "kutu1", "remzi"].includes(s.id) ? `salon-${s.id}` : "");
  for (const s of KOSE) await scene(`ring:${s.id}`, "ring", s.id === "bandaj" ? "kose" : "");
  for (const s of KAPIDA) await scene(`sok:kapi:${s.id}`, "sokhane", s.id === "liste" ? "kapi" : "", { k: "dans", id: "sokhane", who: "elif" });
  for (const s of PISTTE) await scene(`sok:pist:${s.id}`, "sokhane", s.id === "daire" ? "pist" : "", { k: "dans", id: "sokhane", who: "elif" });
  for (const [k, id] of [["sinema", "dolmus"], ["tiyatro", "gicirti"], ["gulme", "nalan"], ["konser", "makbule"]]) for (const [i, l] of [PERDE[k].once, PERDE[k].icinde].entries())
    for (const [j, s] of l.entries()) await scene(`gez:${k}:${i}:${s.id}`, "gezi", j ? "" : `${k}-${i}`, { k, id, who: "elif" });
  for (const [i, l] of SOFRA.entries()) for (const [j, s] of l.entries()) await scene(`gez:sofra:${i}:${s.id}`, "gezi", i + j ? "" : "sofra", { k: "sofra", id: "sofra", who: "elif" });
  // the pavement afterwards, for every film and play there is, with somebody and alone
  for (const [i, f] of [...FILMLER, ...OYUNLAR, ...KOMIKLER, ...GRUPLAR].entries()) await scene("gez:cikis", "gezi", i === 3 ? "cikis" : "", { k: i < FILMLER.length ? "sinema" : i < FILMLER.length + OYUNLAR.length ? "tiyatro" : i < FILMLER.length + OYUNLAR.length + KOMIKLER.length ? "gulme" : "konser", id: f[0], who: i % 3 ? "elif" : "" });
  await scene("kenar:1", "kitap", "kenar");
  report.met = met;

  // ---- fourteen steps down: a card, a programme, a bar with a finger and with the keys, and not at all ----
  await to(noon(50) + 5 * 60, [71.4, 10.2]);
  await page.waitForFunction(() => window.__se.target()?.id === "salon", null, { timeout: 6000 });
  await page.locator("#prompt").tap();
  await page.waitForTimeout(150);
  assert.match(await page.textContent("#panel"), /Pehlivan Remzi[\s\S]*Üye ol/);
  await look("the gym, from the stairs", "salon-kapi");
  await press("uye");
  assert.match(await page.textContent("#panel"), /30 gün/);
  await look("the gym, with a card", "salon");
  for (const how of ["finger", "keys"]) {
    await to(noon(how === "keys" ? 52 : 51) + 5 * 60, [71.4, 10.2], { govde: { ...body, uye: 1e9 } });
    await counter("salon");
    const was = await se(() => window.__se.world().player.stats.guc);
    await press("demir");
    await page.waitForSelector("#panel .el-demir");
    if (how === "finger") await look("a bar, before it goes up", "demir-once");
    await play(how, how === "finger" ? "demir" : "", 4);
    const got = await se(() => {
      const p = window.__se.world().player;
      return [p.held, p.govde.n, p.stats.guc, p.done.idmanDay];
    });
    assert.equal(got[0], "salon", how);
    assert.ok(got[1] === 1 && got[2] > was + 1.2, `${how}: ${JSON.stringify(got)}`);
  }
  await to(noon(53) + 5 * 60, [71.4, 10.2], { govde: { ...body, uye: 1e9, prog: "esnek", n: 80, gun: [48, 49, 50, 51, 52], sakat: noon(58), kon: 80 } });
  assert.match(await counter("salon"), /Sakatlık/);
  await look("the gym, for somebody who has overdone it", "salon-sakat", SMALL);
  await press("calis");
  assert.equal(await se(() => window.__se.world().player.held), "salon", "bending is allowed");

  // ---- the second Saturday of a month, at ten: a corner, a bell, a towel ----
  const night = await se((d) => {
    // day 0 is a Tuesday, 18 April 2017
    for (let k = d; ; k++) {
      const q = new Date(Date.UTC(2017, 3, 18 + k));
      if (q.getUTCDay() === 6 && q.getUTCDate() > 7 && q.getUTCDate() <= 14) return k;
    }
  }, 54);
  await to(night * DAY + 22 * 60, [71.4, 10.2], { govde: { ...body, uye: 1e9 } });
  assert.match(await counter("salon"), /Dövüş gecesi[\s\S]*İpin arasına gir: Nail/);
  await look("the cellar, that night", "gece");
  await press("ring:gir");
  // A bout closes the counter first. On a busy browser the corner is painted on a later frame.
  // Read the actual decision, then require the corresponding visible screen.
  await page.waitForFunction((d) => window.__se.world().player.ring?.f.gece === d, night, { timeout: 8000 });
  const raid = await se((d) => window.__se.world().player.ring.f.baskin === d, night);
  report.ring = raid ? "raid" : "bout";
  if (!raid) {
    await page.locator("#panel .an-yol").first().waitFor({ state: "visible", timeout: 8000 });
    await page.locator("#panel .an-yol [data-w^='yol:']").first().tap();
    await page.waitForTimeout(200);
    if (await page.locator("#panel [data-w='kapat']").count()) await page.locator("#panel [data-w='kapat']").tap();
    await page.waitForFunction(() => !!window.__se.world().fight, null, { timeout: 8000 });
    await page.waitForTimeout(700);
    assert.equal(await se(() => window.__se.world().fight.why), "ring");
    await look("between the ropes", "ring", SMALL);
    assert.equal(await page.locator("#panel .ringde").count(), 1, "and it is the ring that is seen, not the street");
    // whatever the frame cuts away, it is never one of the two between the ropes
    for (const [width, height] of [...SIZES, [1280, 800]]) {
      await page.setViewportSize({ width, height });
      await page.waitForTimeout(60);
      const [l, r, f] = await se(() => {
        const q = document.querySelector("#panel .ringde .an-sahne").getBoundingClientRect(),
          f = document.querySelector("#panel .ringde").getBoundingClientRect();
        return [q.left + q.width * (65 / 176) - f.left, f.right - (q.left + q.width * (113 / 176)), f.width];
      });
      assert.ok(l >= -1 && r >= -1, `both of them are in the ring at ${width}×${height}: ${Math.round(l)} and ${Math.round(r)} of ${Math.round(f)}`);
    }
    await page.setViewportSize({ width: 390, height: 844 });
    await page.locator('#panel [data-move="vur"]').tap();
    await page.waitForTimeout(900);
    await look("a round of it", "raunt", [...SMALL, [390, 844], [1280, 800]]);
    const towel = page.locator('#panel [data-move="ver"]');
    assert.match(await towel.textContent(), /Havluyu at/);
    await towel.tap();
    await page.waitForFunction(() => window.__se.world().player.ring.maglup === 1, null, { timeout: 15000 });
    const p = await se(() => [window.__se.world().player.law.sabika, window.__se.world().player.held]);
    assert.notEqual(p[1], "nezaret", "nobody is taken away from here");
    await look("and the towel", "havlu", SMALL);
    await page.locator('#panel [data-a="fightclose"]').tap();
    await page.waitForTimeout(150);
  } else {
    await page.locator("#panel").getByText(/Polis!/).first().waitFor({ state: "visible", timeout: 8000 });
    assert.match(await page.textContent("#panel"), /Polis/);
  }

  // ---- the second floor: a needle and a shop ----
  await to(noon(57), STREET); // a Wednesday: the needles sleep on Sundays and Mondays
  assert.match(await counter("pasaj"), /İkinci kat[\s\S]*Hediyelik[\s\S]*dövme/);
  await look("the arcade, with a floor more", "pasaj");
  await press("go:dovme");
  await look("the wall of drawings", "dovme");
  await press(`sec:${MOTIF.findIndex((q) => q.id === "karga") + 1}`);
  await look("where to", "dovme-nereye", SMALL);
  await press("yaz:karga:boyun");
  assert.deepEqual(await se(() => [window.__se.world().player.held, window.__se.world().player.govde.dovme.length]), ["dovme", 1]);
  await to(noon(58), STREET, { govde: { ...body, dovme: [{ id: "karga", yer: "boyun", m: noon(40), iyi: noon(54) }, { id: "isim", yer: "kol", ad: "Anne", m: noon(20), iyi: noon(34) }], sakal: [5, 57], tirnak: [1, 70], f: {} } });
  await se(() => (window.__se.world().tick += 20 * 25));
  await page.waitForFunction(() => window.__se.world().player.look.ek > 0, null, { timeout: 30000 });
  await look("a line on a neck, a beard, ten blue nails, in the street", "sokakta", [[390, 844], [844, 390]]);
  assert.match(await counter("saglik"), /Lazer/);
  await look("a light over it", "lazer", SMALL);
  await to(noon(59), STREET, { gezi: { ...empty, bilir: { elif: ["kitap", "deniz"], riza: ["oyun"] }, paket: [{ id: ARMAGAN[0][0], m: 0 }] } });
  await counter("armagan");
  await look("a shop with one of everything", "armagan");
  await page.locator('#panel [data-svc^="paket:"]:not([disabled])').first().tap();
  await page.waitForTimeout(120);
  assert.equal(await se(() => window.__se.world().player.gezi.paket.length), 2);
  await shut();
  await se(() => {
    const w = window.__se.world(),
      n = w.npcs.find((q) => q.id === "elif");
    Object.assign(n, { hidden: null, x: 31.3, y: 15.5, path: [], pi: 0, goal: null, act: { type: "idle", until: window.__se.minute() + 200 } });
    n.rel.player = 30;
    window.__se.talk("elif");
  });
  await page.waitForSelector("#talk-opts button", { timeout: 6000 });
  await page.waitForTimeout(400);
  const give = page.locator("#talk-opts button", { hasText: "Paketi uzat" }).first();
  assert.equal(await give.count(), 1, await page.textContent("#talk-opts"));
  await give.tap();
  await page.waitForTimeout(200);
  assert.equal(await se(() => Object.keys(window.__se.world().player.gezi.verdi).length), 1);
  await se(() => (window.__se.world().convo = null));

  // ---- a chair before a mirror ----
  await to(noon(60), [64.6, 10.2], {});
  await se(() => (window.__se.world().player.bio.sex = "e"));
  assert.match(await counter("berber"), new RegExp(`${SAKAL[1].ad}[\\s\\S]*${TIRNAK[0][0]}`));
  await look("a barber who can do more than one thing", "berber");
  await press("sakal:3");
  await press("tirnak:2");
  assert.deepEqual(await se(() => [window.__se.world().player.govde.sakal[0], window.__se.world().player.govde.tirnak[0], window.__se.world().player.held]), [3, 2, "tirnak"]);

  // ---- a table by the stove, a strip of sand, a floor ----
  for (const [svc, id, cls, m, at, more] of [
    ["kahve", "bilek", "bilek", noon(64) + 3 * 60, [60.4, 10], {}],
    ["av", "poligon", "nisan", noon(64) + 60, [15.6, 10], {}],
    ["sokhane", "dans", "dans", noon(65) + 11 * 60, [43.5, 4.4], {}],
  ]) for (const how of ["finger", "keys"]) {
    await to(m + (how === "keys" ? DAY : 0), at, more);
    if (svc === "sokhane") await se(() => {
      const w = window.__se.world();
      w.player.done.sokGece = w.player.done.sokSor = Math.floor((window.__se.minute() - 300) / 1440);
    });
    await counter(svc);
    if (how === "finger") await look(`${svc}, with something for one's own hands`, svc);
    await press(id);
    await page.waitForSelector(`#panel .el-${cls}`);
    if (how === "finger") await look(`${cls}, before it begins`, `${cls}-once`);
    await play(how, how === "finger" ? cls : "", 5);
    const p = await se(() => {
      const p = window.__se.world().player;
      return { held: p.held, bilek: p.ring.bilek.length, nisan: p.ring.nisan, dans: p.done.dansEn ?? 0 };
    });
    if (svc === "kahve") assert.equal(p.bilek, 1, `${how}: ${JSON.stringify(p)}`);
    else if (svc === "av") assert.ok(p.held === "poligon" && p.nisan >= 36, `${how}: ${JSON.stringify(p)}`);
    else assert.ok(p.held === "dans" && p.dans >= 60, `${how}: ${JSON.stringify(p)}`);
  }
  // whoever would rather not
  await to(noon(66) + 3 * 60, [60.4, 10]);
  await counter("kahve");
  await press("bilek");
  await page.waitForSelector("#panel .el-bilek");
  await page.locator('#panel [data-el="dur"]').tap();
  await page.waitForTimeout(150);
  assert.ok(await se(() => window.__se.world().player.ring.f.bilekN === 1 && !window.__se.el()), "and the dice have pushed");

  // ---- up a stair: a card, a book, an hour by the window ----
  await to(noon(67), [99.5, 10.1]);
  await page.waitForFunction(() => window.__se.target()?.id === "kutup", null, { timeout: 6000 });
  await page.locator("#prompt").tap();
  await page.waitForTimeout(150);
  await press("kart");
  await look("a room full of books", "kutup");
  await page.locator('#panel [data-svc^="al:"]:not([disabled])').first().tap();
  await page.waitForTimeout(120);
  assert.equal(await se(() => window.__se.world().player.gezi.kitap.length), 1);
  await se((l) => Object.assign(window.__se.world().player.gezi, { kitap: l }), [{ id: RAF[0][0], by: 40, n: 1 }, { id: RAF[1][0], by: 80, n: RAF[1][3] }]);
  await counter("kitap");
  await look("what one has on loan", "kitap", SMALL);
  await press(`oku:${RAF[0][0]}`);
  assert.deepEqual(await se(() => [window.__se.world().player.held, window.__se.world().player.gezi.kitap[0].n]), ["kitap", 2]);

  // ---- a whole evening, from the telephone to the last word on the pavement ----
  const saturday = await se((d) => {
    for (let k = d; ; k++) if (new Date(Date.UTC(2017, 3, 18 + k)).getUTCDay() === 6) return k;
  }, 92); // late in July: no fair, no feast, nothing else on the calendar
  await to(saturday * DAY + 17 * 60, [38.5, 24.4]);
  await se(() => {
    const w = window.__se.world(),
      p = w.player,
      n = w.npcs.find((q) => q.id === "elif");
    p.phone.plan = p.phone.until = 1e12;
    if (!p.phone.who.includes("elif")) p.phone.who.push("elif");
    n.rel.player = 95;
    p.done.kutupDay = 0;
  });
  await se(() => window.__se.phone("home"));
  await page.waitForTimeout(200);
  await look("the telephone, with an evening on it", "telefon");
  await page.locator('#panel [data-ph="app:program"]').tap();
  await page.waitForTimeout(200);
  assert.match(await page.textContent("#panel h2"), /Köşk'ün programı/);
  await look("what is on this week", "program");
  await press("sec:1");
  await look("and with whom", "kiminle");
  for (let i = 0; i < 6 && !(await se(() => window.__se.world().player.gezi.plan)); i++) {
    // whoever says no is asked again on another day
    await se(() => {
      const g = window.__se.world().player.gezi;
      delete g.f["d:elif"];
      g.f.sec = 1;
    });
    await counter("program");
    await press("davet:1:elif");
  }
  const plan = await se(() => window.__se.world().player.gezi.plan);
  assert.equal(plan?.who, "elif", "she comes along");
  await shut();
  await se((m) => {
    const w = window.__se.world();
    w.tick = (m - 34 - 300) * 20;
    Object.assign(w.npcs.find((q) => q.id === "elif"), { hidden: null, x: 36.5, y: 24, path: [], pi: 0, goal: null, act: { type: "idle", until: m - 33 } });
  }, plan.m);
  await page.waitForFunction(() => /İçeri girin/.test(window.__se.target()?.label ?? ""), null, { timeout: 60000 }).catch(() => undefined);
  assert.match(await se(() => window.__se.target()?.label ?? ""), /İçeri girin/, await se(() => JSON.stringify([window.__se.target(), window.__se.minute(), window.__se.world().player.gezi.plan, [window.__se.world().player.x, window.__se.world().player.y], ((n) => [n.x, n.y, n.hidden])(window.__se.world().npcs.find((q) => q.id === "elif"))])));
  await page.locator("#prompt").tap();
  let asked = 0;
  for (let end = Date.now() + 240000; Date.now() < end && (await se(() => !!window.__se.world().player.gezi.plan || !!window.__se.world().player.career.at)); ) {
    const way = page.locator("#panel .an-yol [data-w^='yol:']").first(),
      shutIt = page.locator("#panel [data-w='kapat']").first();
    if (await way.count()) {
      if (asked < 3) await look(`the evening, ${asked + 1}`, `aksam-${asked + 1}`, SMALL);
      asked++;
      await way.tap();
    } else if (await shutIt.count()) await shutIt.tap();
    else await se(() => {
      // an hour in the dark, without sitting it out
      const w = window.__se.world();
      if (w.player.sleepUntil > window.__se.minute() + 2) w.tick = (w.player.sleepUntil - 2 - 300) * 20;
    });
    await page.waitForTimeout(160);
  }
  const after = await se(() => {
    const p = window.__se.world().player;
    return { plan: p.gezi.plan, gordu: Object.keys(p.gezi.gordu).length, gezi: p.done.gezi, rel: window.__se.world().npcs.find((q) => q.id === "elif").rel.player };
  });
  assert.ok(asked >= 3 && !after.plan && after.gordu === 1 && after.gezi >= 1, JSON.stringify([asked, after]));

  // ---- and what is played with nobody looking, on a square with a stage on it ----
  await to(75 * DAY + 19 * 60 + 25, [24.5, 19.6]);
  await look("a band on the square", "meydan", [[390, 844], [844, 390]]);

  await ctx.close();
  assert.deepEqual([...new Set(problems)].slice(0, 12), [], "what stood wrong");
  assert.deepEqual(errs, []);
  return { ...report, looked, problems, errors: errs };
}
