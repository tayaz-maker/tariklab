// A name, and what comes with it, done with a finger: run by bot.mjs and tour.mjs. Everything that can be brought to the door or come up at a
// table, on the smallest screens; four chairs and a nickname on the crew's page; a table asked for at a corner and sat down at the evening
// after; somebody who comes along for a walk and gets into the car. And what the street calls them, sixteen ways; a Friday in the yard of the
// mosque; and what is on one, behind the cupboard and in the boot.
import assert from "node:assert/strict";
import { join } from "node:path";
import { ADAM, HUSUMET, MASA, ORGUT, RICA, TEMIZ, TOREN } from "../../src/games/social-engine/world/nizam.ts";
import { ADSOZ, CUMA, SOKAK_ADI } from "../../src/games/social-engine/world/ad.ts";
import { AVLU } from "../../src/games/social-engine/sim/ad.ts";
import { TABLE } from "../../src/games/social-engine/sim/nizam.ts";
import { turfDef } from "../../src/games/social-engine/world/turf.ts";
import { SIZES, audit } from "./phone.mjs";
import { life } from "./road.mjs";
import { misread } from "./worst.mjs";

const SMALL = [[320, 568], [667, 375]],
  DAY = 1440;

export async function nizamChecks(browser, base, out) {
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
      if (picture) await page.screenshot({ path: join(out, `nizam-${picture}.png`) });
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
        // nobody of theirs is after one unless the scene is about that: on a slow machine there is time for a patrol to come round
        w.chase = null;
        Object.assign(p.law, { racon: 40, heat: 0 });
        Object.assign(p, more);
      }, [m, at, more]);
      const had = await se(() => window.__se.minute());
      await page.waitForFunction((m) => window.__se.minute() > m, had, { timeout: 20000 });
    },
    /** Whether what is waited for is what the button offers; if it does not come, what was there instead. */
    offered = async (id) => {
      await page.waitForFunction((id) => window.__se.target()?.id === id, id, { timeout: 12000 }).catch(() => undefined);
      assert.equal(await se(() => window.__se.target()?.id), id, await se(() => {
        const w = window.__se.world(),
          p = w.player;
        return `instead: ${JSON.stringify([window.__se.target(), window.__se.minute() % 1440, [p.x, p.y], p.held, p.career.at, w.chase, w.fight?.foe, w.convo?.npc, p.law.heat, p.nizam.cuma, p.nizam.masa])}`;
      }));
    },
    hands = ["ferhat", "burak", "emre"].map((id, i) => ({ id, sadik: 66 - i * 14, ucret: 120, job: "bos", turf: "carsi", since: i * DAY, usta: 2, out: 0, why: "", borc: 0, goz: 0 })),
    book = (more = {}) => ({ unvan: 3, since: 0, rol: {}, lakap: {}, rica: { next: 1e12, had: [] }, adam: { next: 1e12, had: {} }, son: [], husum: [], soz: {}, kirik: {}, f: {}, ...more });

  // ---- everything that can come up ----
  const noon = (d) => d * DAY + 12 * 60;
  await to(noon(48) + 7 * 60, [24.5, 20.5], { nizam: book({ husum: [{ who: "okan", yon: "aile", next: 1e12, n: 1 }, { who: "kamil", yon: "sen", next: 1e12, n: 1 }], orgut: { by: "keten", rung: 0, m: 0, guven: 40, n: 3, next: 1e12, had: [] } }), crew: { name: "Lodosçular", kasa: 900, raid: null, how: {}, log: [], f: {}, hands } });
  let met = 0;
  const scene = async (id, t, picture = "") => {
    const text = await se(([id, what]) => {
      const w = window.__se.world(),
        p = w.player;
      p.career.at = null;
      if (id === "temiz:") p.nizam.temiz = { m0: 0, n: 3, next: 1e12, by: "", ch: 0 };
      p.career.at = { k: "nizam", id, m: window.__se.minute(), what };
      window.__se.open("mesai");
      return document.querySelector("#panel").textContent;
    }, [id, t.id]);
    assert.doesNotMatch(text, /[{}]|undefined|NaN/, t.id);
    assert.ok(text.length > 60, `${id} ${t.id}`);
    await look(`${id} ${t.id}`, picture, SMALL);
    met++;
  };
  for (const t of TOREN) await scene("toren:", t, t.id === "baba" ? "baba" : "");
  for (const t of ADAM) await scene("adam:ferhat:emre", t, t.id === "izin" ? "adam" : "");
  for (const t of RICA) await scene(t.need === "esnaf" ? "rica:zeki" : "rica:", t, { lamba: "lamba", kedi: "kedi", alacak: "rica" }[t.id] ?? "");
  await scene("masa:keten", MASA.gir, "masa");
  await scene("masa:keten:ferhat", MASA.cagri);
  await scene("husum:okan", HUSUMET.aile, "aile");
  await scene("husum:kamil", HUSUMET.sen);
  await scene("birak:", ORGUT.birak, "birak");
  for (const t of [ORGUT.gir, ...ORGUT.isler, ...ORGUT.yuksel, ORGUT.ayril]) await scene("orgut:keten", t);
  for (const t of TEMIZ) await scene("temiz:", t, t.id === "ilk" ? "halka" : "");
  for (const k of Object.keys(SOKAK_ADI)) await scene(`ad:${k}`, ADSOZ, k === "sessiz" ? "ad" : "");
  await scene("cuma:ferhat:halil", CUMA.husum, "cuma");
  await scene("cuma:keten:halil", CUMA.rakip);
  report.met = met;
  // one of them answered with a finger
  await scene("rica:", RICA.find((t) => t.id === "cukur"));
  await page.locator("#panel .an-yol [data-w^='yol:']").first().tap();
  await page.waitForTimeout(200);
  await look("and what came of it", "", SMALL);
  await page.locator("#panel [data-w='kapat']").tap();

  // ---- the crew's page: a name, four chairs, a nickname ----
  await to(noon(49), [24.5, 20.5], { nizam: book({ soz: { bulut: { k: "ittifak", until: noon(90), yok: 0 } }, husum: [{ who: "okan", yon: "aile", next: 1e12, n: 1, hot: true }] }) });
  await se(() => window.__se.phone("tayfa"));
  await page.waitForTimeout(150);
  assert.match(await page.textContent("#panel"), /Ağabey|Abla/);
  await look("the crew's page", "tayfa");
  await page.locator('#panel [data-ph="adam:ferhat"]').tap();
  await page.waitForTimeout(150);
  await page.locator('#panel [data-ph="rol:ferhat:sag"]').tap();
  await page.waitForTimeout(120);
  await page.locator('#panel [data-ph="lakap:ferhat"]').tap();
  await page.waitForTimeout(120);
  assert.deepEqual(await se(() => [window.__se.world().player.nizam.rol.sag, !!window.__se.world().player.nizam.lakap.ferhat]), ["ferhat", true]);
  await look("somebody with a chair and a name", "adam-sayfa");
  await shut();

  // ---- what the street calls one, and what is on one ----
  for (const [i, tarz] of [[6, 0, 0], [0, 8, 0], [0, 0, 9]].entries()) {
    await to(noon(49) + 60 + i * 10, [30.5, 25.4], { nizam: book({ ad: { s: ["Fısıltı", "Kapı Kolu", "Kırmızı Kart"][i], k: "sessiz", m: 0 } }) });
    await se((t) => {
      const w = window.__se.world();
      w.player.law.tarz = t;
      w.player.law.heat = 45;
      w.player.law.charges = [{ k: "tezgah", m: 0, proof: 0.3, iz: { ort: 1 } }];
      window.__se.phone("tayfa");
    }, tarz);
    await page.waitForTimeout(150);
    assert.match(await page.textContent("#panel"), /Fısıltı|Kapı Kolu|Kırmızı Kart/);
    await look(`known for it: ${tarz}`, i === 2 ? "ad-sayfa" : "", SMALL);
    await shut();
    await se(() => window.__se.open("svc:suc"));
    await page.waitForTimeout(150);
    await look(`dark work, known for it: ${tarz}`, "", SMALL);
    await shut();
  }
  await to(noon(49) + 200, [30.5, 25.4], {});
  await se(() => {
    const w = window.__se.world(),
      p = w.player;
    p.inv = { ...p.inv, bicak: 1, levye: 1, celik: 1, yardim: 2, esrar: 4 };
    p.stats.saglik = 52;
    p.zula = { ev: { tabanca: 1, eroin: 2 } };
    p.cars = [...p.cars.filter((c) => c.id !== 71), { id: 71, k: "araba", x: 31.6, y: 24.6, a: 0, v: 0, fuel: 90, cond: 80, col: 3, how: "own", tax: 1e9 }];
    window.__se.open("svc:zula");
  });
  await page.waitForTimeout(200);
  await look("what is on one, beside the car", "ust");
  await page.locator('#panel [data-svc="koy:car:levye"]').tap();
  await page.waitForTimeout(150);
  await page.locator('#panel [data-svc="sar"]').tap();
  await page.waitForTimeout(150);
  assert.deepEqual(await se(() => [window.__se.world().player.zula.car[71].levye, window.__se.world().player.inv.levye ?? 0, window.__se.world().player.inv.yardim]), [1, 0, 1]);
  await look("put away and bandaged", "", SMALL);
  await shut();

  // ---- a Friday, with a finger ----
  let fri = 50;
  while ((fri + 1) % 7 !== 4) fri++;
  await to(noon(fri) + 85, [AVLU.x, AVLU.y], { nizam: book({ husum: [{ who: "ferhat", yon: "sen", next: 1e12, n: 1 }], cuma: { by: "halil", k: "husum", id: "ferhat", m: noon(fri) + 85 } }) });
  await offered("cuma");
  await page.screenshot({ path: join(out, "nizam-avlu.png") });
  await page.locator("#prompt").tap();
  await page.waitForSelector("#panel .an-yol", { timeout: 6000 });
  assert.match(await page.textContent("#panel"), /Cuma çıkışı/i);
  await page.locator("#panel .an-yol [data-w^='yol:']").first().tap();
  await page.waitForTimeout(150);
  await page.locator("#panel [data-w='kapat']").tap();
  assert.equal(await se(() => window.__se.world().player.nizam.husum.length), 0);

  // ---- a table is asked for at a corner, and sat down at ----
  const c = turfDef("degirmen").corner;
  await to(noon(50) + 8 * 60, c, { nizam: book() });
  await se(() => window.__se.open("svc:kose"));
  await page.waitForTimeout(150);
  await look("a corner with something to talk about", "kose");
  await page.locator('#panel [data-svc="masaya"]').tap();
  await page.waitForTimeout(150);
  const when = await se(() => window.__se.world().player.nizam.masa?.m);
  assert.ok(when, `no table was promised: ${(await page.textContent("#panel")).slice(0, 400)} ${await se(() => JSON.stringify([window.__se.minute() % 1440, window.__se.world().player.career.at, window.__se.world().player.law.heat]))}`);
  await shut();
  await to(when - 6, [TABLE.x, TABLE.y], { nizam: book({ masa: { by: "keten", m: when } }) });
  await offered("masa");
  await page.locator("#prompt").tap();
  await page.waitForSelector("#panel .an-yol", { timeout: 6000 });
  assert.match(await page.textContent("#panel"), /Arka oda/i);
  await page.locator("#panel .an-yol [data-w^='yol:']").nth(2).tap();
  await page.waitForTimeout(150);
  await page.locator("#panel [data-w='kapat']").tap();
  assert.equal(await se(() => window.__se.world().player.nizam.soz.keten.k), "sinir");

  // ---- somebody comes along ----
  await to(noon(51) + 5 * 60, [30.5, 25.4], { nizam: book() });
  await se(() => {
    const w = window.__se.world(),
      n = w.npcs.find((q) => q.id === "okan");
    n.rel.player = 98;
    w.player.met.okan = { n: 3, day: 0, facts: 0, small: 0, news: 0 };
    Object.assign(n, { hidden: null, x: 31.6, y: 25.4, path: [], pi: 0, hunger: 5, goal: null, act: { type: "idle", until: window.__se.minute() + 60 } });
    window.__se.talk("okan");
  });
  await page.waitForTimeout(250);
  let came = false;
  for (let i = 0; i < 6 && !came; i++) {
    await se(() => {
      const w = window.__se.world();
      w.player.nizam.f = {};
      if (!w.convo) window.__se.talk("okan");
    });
    await page.waitForTimeout(150);
    const b = page.locator("#talk-opts button").filter({ hasText: "biraz dolaşalım" });
    if (await b.count()) await b.first().tap();
    await page.waitForTimeout(200);
    came = await se(() => !!window.__se.world().player.nizam.yan);
    if (!came) await se(() => (window.__se.world().convo = null));
  }
  assert.ok(came, "somebody that fond of one comes along");
  await page.locator("#talk-opts button").last().tap();
  await page.waitForTimeout(150);
  await page.keyboard.down("a");
  await page.waitForTimeout(2600);
  await page.keyboard.up("a");
  await page.waitForTimeout(700);
  const gap = await se(() => {
    const w = window.__se.world(),
      n = w.npcs.find((q) => q.id === "okan");
    return [Math.hypot(n.x - w.player.x, n.y - w.player.y), w.player.x, !!w.player.nizam.yan];
  });
  assert.ok(gap[2] && gap[0] < 3 && gap[1] < 29.5, `a step or two behind: ${JSON.stringify(gap)}`);
  await page.screenshot({ path: join(out, "nizam-yan.png") });
  report.behind = Number(gap[0].toFixed(2));
  await ctx.close();
  return { ...report, looked, problems, errors: errs };
}
