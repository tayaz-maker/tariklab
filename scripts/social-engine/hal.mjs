// The inner side of a day, with a finger: run by bot.mjs and tour.mjs. Every question of it, the four pages, eleven faces at the top of the screen, a
// pot over a flame, three strings and a box of wires played with a finger, with the keys and not at all; a picture painted where one stands and seen on
// the easel at home, a plate handed to a neighbour, a socket with its lid off, and a room full of people on the last Friday of a month. The words are
// read by tests/hal.test.ts, ev.test.ts, hobi.test.ts and el.test.ts.
import assert from "node:assert/strict";
import { join } from "node:path";
import { HALLER, NEDEN } from "../../src/games/social-engine/world/duygu.ts";
import { AMACLAR, KORKULAR } from "../../src/games/social-engine/world/heves.ts";
import { KURSLAR, MIKROFON } from "../../src/games/social-engine/world/hobi.ts";
import { sonCuma } from "../../src/games/social-engine/sim/hobi.ts";
import { SIZES, audit } from "./phone.mjs";
import { life } from "./road.mjs";
import { misread } from "./worst.mjs";

const SMALL = [[320, 568], [667, 375]],
  DAY = 1440,
  HOME = [12.4, 4.6],
  STREET = [30.5, 15.5],
  /** What stands at home for one's own hands, and what may give up. */
  ROOM = [["saz", 8, 5], ["boya", 11, 8], ["saksi", 12, 8], ["tezgahcik", 8, 8], ["radyo", 13, 4]].map(([k, x, y], i) => ({ id: 950 + i, k, x, y }));

export async function halChecks(browser, base, out) {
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
      if (picture) await page.screenshot({ path: join(out, `hal-${picture}.png`) });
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
      await se(([m, at, more, room]) => {
        const w = window.__se.world(),
          p = w.player,
          d = Math.floor(m / 1440);
        w.tick = (m - 300) * 20 - 4;
        delete w.eco.lev;
        w.over = w.toast = w.chase = null;
        w.weather = { kind: "clear", from: 0, to: 0 };
        for (const n of w.npcs) Object.assign(n, { hidden: n.home, path: [], pi: 0, goal: null, tram: null });
        Object.assign(p, { held: null, sleepUntil: 0, seat: null, on: null, hunger: 60, energy: 90, money: 900, x: at[0], y: at[1] });
        Object.assign(p.stats, { saglik: 90, moral: 60 });
        Object.assign(p.rent, { owed: 0, due: m + 90000 });
        p.law.heat = 0;
        p.phone.plan = p.career.next = p.family.next = 1e12;
        if (p.care) p.care.next = 1e12;
        if (p.nizam) p.nizam.adam.next = p.nizam.rica.next = 1e12;
        if (p.un) p.un.next = 1e12;
        if (p.mah) p.mah.next = 1e12;
        if (p.bills) Object.assign(p.bills, { due: [], cut: {} });
        p.service.st = "yapti";
        p.done.adim = 1;
        p.done.restDay = d;
        p.closet.kir = 0;
        p.inv.erzak = 6;
        p.fish = 3;
        p.house.items = structuredClone(room);
        p.house.rev++;
        p.duygu = { l: [], s: {}, k: "", m, g: 0, z: {}, o: 1, f: { laf: d, isgun: 0 } };
        p.heves = { amac: null, bitti: [], l: [], kork: {}, n: 0, huy: [], hak: 0, next: 1e12, f: { sor: 1e9 } };
        p.mutfak = { lv: 1, xp: 40, bil: ["makarna", "menemen", "corba", "yahni"], n: {}, dolap: [], tabak: null, geri: [], f: {} };
        p.ev = { boz: [], f: {} };
        p.hobi = { k: { muzik: { lv: 2, xp: 90, m, n: 0 }, tamir: { lv: 1, xp: 40, m, n: 0 } }, saksi: [null, null, null, null], resim: [], sarki: [], kurs: null, f: {} };
        Object.assign(p, more);
      }, [m, at, more, ROOM]);
      const had = await se(() => window.__se.minute());
      await page.waitForFunction((m) => window.__se.minute() > m, had, { timeout: 20000 });
    },
    noon = (d) => d * DAY + 12 * 60,
    /** What has come up, put there by hand and looked at. */
    scene = async (id, what, picture = "", heves = null) => {
      const text = await se(([id, what, heves]) => {
        const p = window.__se.world().player;
        if (heves) Object.assign(p.heves, heves);
        p.career.at = { k: "hal", id, m: window.__se.minute(), what, step: 0 };
        window.__se.open("mesai");
        return document.querySelector("#panel").textContent;
      }, [id, what, heves]);
      assert.doesNotMatch(text, /[{}]|undefined|NaN/, `${id} ${what}: ${text.slice(0, 200)}`);
      assert.ok(text.length > 60, `${id} ${what}`);
      assert.ok(await page.locator("#panel .an-sahne").count(), `${id}: it has a picture`);
      await look(`${id} ${what}`, picture, SMALL);
      met++;
    },
    counter = async (id) => {
      await se((a) => window.__se.open(`svc:${a}`), id);
      await page.waitForTimeout(120);
      const t = await page.textContent("#panel");
      assert.doesNotMatch(t, /[{}]|undefined|NaN/, id);
      return t;
    },
    /** One of the games, by whoever knows, with a finger on the buttons or with the keys; how it went. */
    play = async (how, picture = "", at = 4) => {
      await page.locator('#panel [data-el="basla"]').tap();
      const held = [],
        end = Date.now() + 90000,
        /** Where each button is: a finger that is held down is a pointer, and there is one of it. */
        finger = async (i, down) => se(([i, down]) => {
          const b = document.querySelector(`#panel [data-el="${i}"]`);
          if (!b) return;
          b.dispatchEvent(new PointerEvent(down ? "pointerdown" : "pointerup", { bubbles: true, cancelable: true, pointerId: 40 + i, pointerType: "touch", isPrimary: true }));
        }, [i, down]);
      let snapped = !picture;
      for (;;) {
        const d = await se(() => {
          const q = window.__se.el();
          return q && { t: q.s.t, tut: q.ister.tut, vur: q.ister.vur, keys: q.keys };
        });
        if (!d) break;
        assert.ok(Date.now() < end, "it goes on for ever");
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
        if (!snapped && d.t > at) {
          snapped = true;
          await page.screenshot({ path: join(out, `hal-${picture}.png`) });
        }
      }
      for (const [i, on] of held.entries()) if (on && how === "keys") await page.keyboard.up(["ArrowLeft", "Space"][i] ?? "Space").catch(() => undefined);
      await page.waitForTimeout(200);
    };

  // ---- everything that can come up ----
  await to(noon(48) + 7 * 60, HOME);
  for (const why of ["yorgun", "icki", "acik", "acemi"]) await scene(`yangin:${why}`, "yangin", why === "acemi" ? "yangin" : "");
  for (const k of ["priz", "kombi"]) await scene(`tamir:${k}`, "tamir", k === "priz" ? "priz" : "");
  for (const i of [0, 1]) await scene(`ocak:${i}`, "ocak", i ? "" : "ocak");
  for (const k of KURSLAR) for (let i = 0; i < k.ders.length; i++) await scene(`ders:${k.id}:muzeyyen`, String(i), i ? "" : `ders-${k.id}`);
  for (const k of KORKULAR) await scene(`kork:${k.id}`, "sor", k.id === "deniz" ? "korku" : "", { kork: { [k.id]: { g: 40, n: 3, d: 1, m: 0 } } });
  await scene("amac:", "sec", "ne-istiyorsun", { amac: null });
  for (const a of AMACLAR) for (let st = 0; st < 4; st++) await scene(`amac:${a.id}`, "adim", a.id === "sofra" && st === 1 ? "adim" : "", { amac: { id: a.id, m: 0, st } });
  report.met = met;
  // one of them answered with a finger
  await scene("yangin:acemi", "yangin");
  await page.locator("#panel .an-yol [data-w='yol:3']").tap();
  await page.waitForTimeout(200);
  assert.match(await page.textContent("#panel"), /110'u aradın/);
  await look("and what is left of a kitchen", "", SMALL);
  await page.locator("#panel [data-w='kapat']").tap();

  // ---- eleven faces ----
  for (const [i, k] of Object.keys(HALLER).entries()) {
    await to(noon(49) + i * 20, HOME);
    const why = Object.entries(NEDEN).filter(([, n]) => n.k === k && n.h > 1).sort((a, b) => b[1].g - a[1].g)[0][0];
    await se(([k, why]) => {
      const w = window.__se.world(),
        m = window.__se.minute();
      Object.assign(w.player.duygu, { l: [[k, why, 60, m + 6000, "Müzeyyen Teyze"], ["gurur", "derman", 20, m + 900]], k, m, g: 60, z: { karizma: -0.05, irade: 0.04 } });
    }, [k, why]);
    await page.waitForFunction((n) => document.querySelector("#bar-mood").closest(".need").title.endsWith(n), HALLER[k].ad, { timeout: 5000 });
    assert.match(await counter("hal"), new RegExp(HALLER[k].ad));
    await look(`the page of ${k}`, k === "keder" ? "keder" : "", SMALL);
    await shut();
    await look(`the street with ${k}`, k === "nese" ? "yuz" : "", [[320, 568], [844, 390]]);
  }

  // ---- the page of it, full: reasons, what can be done, three wishes, a kindness, something wanted of a life, three fears ----
  await to(noon(50), HOME, {});
  await se((d) => {
    const w = window.__se.world(),
      p = w.player,
      m = window.__se.minute();
    Object.assign(p.duygu, { l: [["ofke", "calindi", 60, m + 900], ["gergin", "ocaktamiydi", 30, m + 100], ["keder", "ayrildin", 20, m + 4000]], k: "ofke", m, g: 60, z: { beden: 0.06, karizma: -0.09, irade: -0.06 } });
    Object.assign(p.heves, { amac: { id: "sofra", m: 0, st: 2 }, l: [{ id: "bulus", ad: "muzeyyen", son: d + 4, b: 0, n: 3 }, { id: "bolluk", son: d + 9, b: 0, n: 1250 }, { id: "tramvay", son: d, b: 0, n: 1 }], kork: { karanlik: { g: 50, n: 1, d, m }, doktor: { g: 30, n: 0, d, m } }, n: 8, hak: 1 });
  }, 50);
  const page0 = await counter("hal");
  assert.match(page0, /Bu hafta canın istiyor[\s\S]*Kendine bir iyilik[\s\S]*Hayattan: Kalabalık bir sofra[\s\S]*Üstüne yürünecekler/);
  await look("one's own page", "hal");
  await page.locator('#panel [data-svc="huy:pratik"]').tap();
  await page.waitForTimeout(120);
  assert.deepEqual(await se(() => window.__se.world().player.heves.huy), ["pratik"]);
  await page.locator('#panel [data-svc="bak:nefes"]').tap();
  await page.waitForTimeout(150);
  assert.ok(await se(() => window.__se.world().player.duygu.l.find((q) => q[1] === "calindi")[2] < 40), "five breaths");
  await shut();
  // from the notebook to it
  await to(noon(50) + 200, HOME);
  await se(() => window.__se.open("journal"));
  await page.waitForTimeout(150);
  await page.locator('#panel [data-tab="life"]').tap();
  await page.waitForTimeout(150);
  await page.locator('#panel [data-svc="go:hal"]').tap();
  await page.waitForTimeout(120);
  assert.match(await page.textContent("#panel h2"), /Sakin/);
  await shut();

  // ---- beside the stove: the button, the page, the flame ----
  const beside = async (at, id, title) => {
    await se((at) => Object.assign(window.__se.world().player, { x: at[0], y: at[1] }), at);
    await page.waitForFunction((id) => (window.__se.target()?.kind === "cook" ? "ocak" : window.__se.target()?.id) === id, id, { timeout: 6000 }).catch(() => undefined);
    await page.locator("#prompt").tap();
    await page.waitForTimeout(150);
    assert.match((await page.textContent("#panel h2").catch(() => "")) ?? "", title, `${id}: ${await se(() => JSON.stringify(window.__se.target()))}`);
  };
  await to(noon(51) + 7 * 60, HOME);
  await beside(HOME, "ocak", /Mutfak/);
  await look("a kitchen", "mutfak");
  for (const [dish, how] of [["yahni", "finger"], ["corba", "keys"]]) {
    await to(noon(51) + 7 * 60 + (how === "keys" ? 120 : 0), HOME);
    await counter("mutfak");
    await page.locator(`#panel [data-svc="ocak:${dish}"]`).tap();
    await page.waitForSelector("#panel .el-ates");
    if (how === "finger") await look("a pot, before it begins", "ates-once");
    await play(how, how === "finger" ? "ates" : "", 7);
    const w = await se(() => {
      const p = window.__se.world().player;
      return { held: p.held, laf: p.house.laf, q: p.mutfak.dolap.at(-1)?.q ?? 1, erzak: p.inv.erzak };
    });
    assert.equal(w.held, "mutfak", `${dish} is on the stove`);
    assert.ok(w.q >= 0.5 && w.erzak < 6, `${how}: ${JSON.stringify(w)}`);
  }
  // whoever would rather not, and whoever changes their mind
  await to(noon(52) + 7 * 60, HOME);
  await counter("mutfak");
  await page.locator('#panel [data-svc="ocak:menemen"]').tap();
  await page.waitForSelector("#panel .el-ates");
  await page.locator('#panel [data-el="dur"]').tap();
  await page.waitForTimeout(150);
  assert.equal(await se(() => window.__se.world().player.done.cooked >= 3 && !window.__se.el()), true, "and the dice have cooked");

  // ---- what is left goes into the fridge, and on a plate to a neighbour ----
  await to(noon(53), HOME);
  await se((m) => window.__se.world().player.mutfak.dolap.push({ id: "yahni", q: 0.9, n: 3, m: m + 2000 }, { id: "corba", q: 0.6, n: 1, m: m - 50 }), noon(53));
  assert.match(await counter("mutfak"), /ekşimiş, at/);
  await page.locator('#panel [data-svc="ayir:0"]').tap();
  await page.waitForTimeout(120);
  await look("with a plate in the hand", "tabak", SMALL);
  await shut();
  await se(() => {
    const w = window.__se.world(),
      n = w.npcs.find((q) => q.id === "riza");
    Object.assign(w.player, { x: 30.5, y: 15.5 });
    Object.assign(n, { hidden: null, x: 31.3, y: 15.5, path: [], pi: 0, goal: null, act: { type: "idle", until: window.__se.minute() + 200 } });
    n.rel.player = 30;
    window.__se.talk("riza");
  });
  await page.waitForSelector("#talk-opts button", { timeout: 6000 });
  await page.waitForTimeout(400);
  const offer = page.locator("#talk-opts button", { hasText: "Tabağı uzat" });
  assert.equal(await offer.count(), 1, await page.textContent("#talk-opts"));
  await offer.tap();
  await page.waitForTimeout(200);
  assert.deepEqual(await se(() => [window.__se.world().player.mutfak.tabak, window.__se.world().player.mutfak.geri.length]), [null, 1]);
  await se(() => (window.__se.world().convo = null));

  // ---- a radio that has given up, and a socket ----
  await to(noon(54), HOME, {});
  await se(() => window.__se.world().player.ev.boz.push({ id: 954, k: "radyo", s: 1, m: 0, x: [] }));
  await beside([13.5, 5.4], "954", /Evdeki bozuklar/);
  await look("a radio with three things it might be", "tamirat");
  await page.locator('#panel [data-svc="fis:954"]').tap();
  await page.waitForTimeout(100);
  await page.locator('#panel [data-svc="dene:954:ip"]').tap();
  await page.waitForTimeout(150);
  assert.deepEqual(await se(() => [window.__se.world().player.ev.boz.length, window.__se.world().player.held, window.__se.world().player.done.carpildi ?? 0]), [0, "ariza", 0]);
  await to(noon(54) + 300, HOME);
  await se(() => {
    window.__se.world().player.house.faults = [{ k: "priz", m: window.__se.minute() }];
    window.__se.phone("esya", "tadilat");
  });
  await page.waitForTimeout(150);
  await page.locator('#panel [data-ph^="kendin:ev:priz"]').first().tap();
  await page.waitForSelector("#panel .an-yol", { timeout: 6000 });
  assert.match(await page.textContent("#panel"), /şalter/);
  await page.locator("#panel .an-yol [data-w='yol:0']").tap();
  await page.waitForTimeout(150);
  assert.match(await page.textContent("#panel"), /Şalteri indirdin/);
  await page.locator("#panel [data-w='kapat']").tap();

  // ---- a saz, a box of wires, a brush ----
  for (const [id, cls, how, at] of [["muzik", "tel", "finger", 6], ["tamir", "kablo", "finger", 2], ["muzik", "tel", "keys", 6], ["tamir", "kablo", "keys", 2]]) {
    await to(noon(how === "keys" ? 56 : 55) + (id === "tamir" ? 120 : 0), HOME);
    await counter("hobi");
    await page.locator(`#panel [data-svc="elle:${id}"]`).tap();
    await page.waitForSelector(`#panel .el-${cls}`);
    if (how === "finger") await look(`${cls}, before it begins`, "", SIZES);
    const xp = await se((id) => window.__se.world().player.hobi.k[id].xp, id);
    await play(how, how === "finger" ? cls : "", at);
    const got = await se((id) => [window.__se.world().player.held, window.__se.world().player.hobi.k[id].xp], id);
    assert.equal(got[0], "hobi");
    assert.ok(got[1] - xp > 15, `${id} with ${how}: ${got[1] - xp}`);
  }
  // a street, painted where one stands, and then on the easel at home
  await to(noon(57) + 240, STREET);
  await counter("hobi");
  await page.locator('#panel [data-svc="tuval"]').tap();
  await page.waitForTimeout(400);
  const made = await se(() => window.__se.world().player.hobi.resim[0]);
  assert.ok(made?.d.length === 384 && new Set(made.d).size >= 3, "it is a picture of something");
  await to(noon(58), HOME, {});
  await se((r) => window.__se.world().player.hobi.resim.push(r, { ...r, ad: "Rıhtım 19.40", as: true }), made);
  await counter("hobi");
  assert.equal(await page.locator("#panel .duvar img").count(), 2);
  await look("what one's hands are for", "hobi");
  await page.locator('#panel [data-svc="as:0"]').tap();
  await page.waitForTimeout(100);
  await page.locator('#panel [data-svc="sec:0"]').tap();
  await page.waitForTimeout(100);
  await page.locator('#panel [data-svc="ek:0:nane"]').tap();
  await page.waitForTimeout(100);
  await page.locator('#panel [data-svc="kurs:saz"]').tap();
  await page.waitForTimeout(100);
  assert.deepEqual(await se(() => [window.__se.world().player.hobi.resim[0].as, window.__se.world().player.hobi.saksi[0]?.id, window.__se.world().player.hobi.kurs?.id]), [true, "nane", "saz"]);
  await shut();
  await page.waitForTimeout(300);
  await look("a flat with something of one's own in it", "ev", [[390, 844], [844, 390]]);
  await beside([9.4, 5.4], "950", /Elinin işi/);
  await shut();

  // ---- on the pavement, and on the last Friday of the month ----
  const crowd = (at, n) => se(([at, n]) => {
    const w = window.__se.world(),
      m = window.__se.minute();
    Object.assign(w.player, { x: at[0], y: at[1] });
    w.npcs.filter((q) => q.id !== "riza").slice(0, n).forEach((q, i) => Object.assign(q, { hidden: null, x: at[0] - 1.6 + (i % 4) * 1.1, y: at[1] + 1.2 + (i >> 2) * 0.8, path: [], pi: 0, goal: null, act: { type: "idle", until: m + 300 } }));
  }, [at, n]);
  await to(noon(59) + 240, STREET);
  await crowd(STREET, 7);
  await counter("hobi");
  await page.locator('#panel [data-svc="elle:sokak"]').tap();
  await page.waitForSelector("#panel .el-tel");
  await play("finger", "sokak", 9);
  assert.ok(await se(() => window.__se.world().player.hobi.f.sokak === 1 && window.__se.world().player.held === "hobi"));
  const friday = sonCuma(noon(60));
  await to(friday - 5, MIKROFON.at);
  await se((m) => (window.__se.world().player.hobi.f.mik = m), friday);
  await crowd(MIKROFON.at, 7);
  await page.waitForFunction(() => /Mikrofona çık/.test(window.__se.target()?.label ?? ""), null, { timeout: 8000 }).catch(() => undefined);
  assert.match(await se(() => window.__se.target()?.label ?? ""), /Mikrofona çık/, await se(() => JSON.stringify([window.__se.target(), window.__se.minute(), window.__se.world().player.hobi.f, [window.__se.world().player.x, window.__se.world().player.y], window.__se.world().player.career.at])));
  await page.locator("#prompt").tap();
  await page.waitForSelector("#panel .el-tel", { timeout: 6000 });
  await look("a room full of people", "mikrofon", SMALL);
  await play("finger");
  assert.deepEqual(await se(() => [window.__se.world().player.done.mikrofon, window.__se.world().player.hobi.f.mik ?? null]), [1, null]);
  assert.ok(await se(() => window.__se.world().player.hobi.f.alkis >= 10), "and they clap");
  await page.waitForTimeout(200);

  await ctx.close();
  assert.deepEqual([...new Set(problems)].slice(0, 12), [], "what stood wrong");
  assert.deepEqual(errs, []);
  return { ...report, looked, problems, errors: errs };
}
