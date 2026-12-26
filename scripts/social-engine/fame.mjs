// Being looked at, done with a finger: run by bot.mjs and tour.mjs. Every picture that can hang on the line, everything that comes of one, a live hour,
// a secret half heard beside two who are talking, the matchbox from the first card to the evening, the paper from the headline to the correction, and
// everything that comes back after months; on the smallest screens. The words themselves are read by tests/fame.test.ts.
import assert from "node:assert/strict";
import { join } from "node:path";
import { CANLI, GOREN, KARELER, LINC, REKLAM } from "../../src/games/social-engine/world/street/fame.ts";
import { BENIM, RICASI } from "../../src/games/social-engine/world/people/secret.ts";
import { ADAYLAR } from "../../src/games/social-engine/world/family/match.ts";
import { KOMSU, OLAY } from "../../src/games/social-engine/world/people/echo.ts";
import { HABERLER } from "../../src/games/social-engine/world/street/paper.ts";
import { SIZES, audit } from "./phone.mjs";
import { life } from "./road.mjs";
import { misread } from "./worst.mjs";

const SMALL = [[320, 568], [667, 375]],
  DAY = 1440;

export async function fameChecks(browser, base, out) {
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
      if (picture) await page.screenshot({ path: join(out, `fame-${picture}.png`) });
    },
    shut = async () => {
      for (let i = 0; i < 4 && (await page.locator("#panel").isVisible()); i++) {
        await page.keyboard.press("Escape");
        await page.waitForTimeout(80);
      }
    },
    /** To another minute, standing somewhere, with nobody in the way. */
    to = async (m, at, un = {}, more = {}) => {
      await se(() => {
        const w = window.__se.world();
        w.player.career.at = null;
        w.convo = w.fight = w.chase = null;
        if (document.querySelector("#panel .an") && !document.querySelector("#panel").hidden) window.__se.open("mesai");
      });
      await shut();
      await se(([m, at, un, more]) => {
        const w = window.__se.world(),
          p = w.player;
        w.tick = (m - 300) * 20 - 4;
        delete w.eco.lev;
        w.over = null;
        w.toast = null;
        w.weather = { kind: "clear", from: 0, to: 0 };
        Object.assign(p, { held: null, sleepUntil: 0, seat: null, on: null, hunger: 10, energy: 90, money: 4000, x: at[0], y: at[1] });
        Object.assign(p.rent, { owed: 0, due: m + 90000 });
        window.__sus();
        p.service.st = "yapti";
        if (p.nizam) p.nizam.adam.next = p.nizam.rica.next = 1e12;
        p.un = { bakan: 640, top: 640, as: [], son: {}, olay: {}, once: {}, sir: [], iste: {}, ric: {}, ind: {}, posta: { n: 0, m: 0, al: 0, ben: null, kose: 0, oku: 0 }, yan: [], had: {}, next: 0, f: {}, ...un };
        Object.assign(p, more);
      }, [m, at, un, more]);
      // the minute that was set, not one more than whatever is read after it: something may come up in it and hold the clock
      await page.waitForFunction((m) => window.__se.minute() >= m, m, { timeout: 20000 });
    },
    noon = (d) => d * DAY + 12 * 60,
    /** What has come up, put there by hand and looked at. */
    scene = async (id, what, picture = "") => {
      const text = await se(([id, what]) => {
        window.__se.world().player.career.at = { k: "un", id, m: window.__se.minute(), what, step: 0 };
        window.__se.open("mesai");
        return document.querySelector("#panel").textContent;
      }, [id, what]);
      assert.doesNotMatch(text, /[{}]|undefined|NaN/, `${id} ${what}: ${text.slice(0, 200)}`);
      assert.ok(text.length > 60, `${id} ${what}`);
      await look(id, picture, SMALL);
      met++;
    },
    phone = async (app) => {
      await se((a) => window.__se.phone(a), app);
      await page.waitForTimeout(150);
      const t = await page.textContent("#panel");
      assert.doesNotMatch(t, /[{}]|undefined|NaN/, app);
      return t;
    };

  // ---- every picture there is, on the line, with what is written under it ----
  const kinds = KARELER.map((q) => q.id);
  for (let i = 0; i < kinds.length; i += 12) {
    const m = noon(50 + i);
    await to(m, [24.5, 20.5], { as: kinds.slice(i, i + 12).map((k, j) => ({ id: i + j + 1, k, ton: j % 3, m: m - 1440 - j * 300, q: 0.5, n: 1234 * (j + 1), y: [["muzeyyen", 0, 0], ["nurettin", 4, 2], ["halil", 1, 0]], ...(j % 5 === 0 ? { r: 1 + (j % 2) } : {}) })) });
    assert.match(await phone("balkon"), /bakan/);
    await look(`the line, ${i}`, "", i ? SMALL : SIZES);
    await page.setViewportSize({ width: 390, height: 3400 });
    await page.waitForTimeout(150);
    await se(() => document.querySelectorAll(".phone, .ph-screen, .ph-body, #panel").forEach((e) => Object.assign(e.style, { height: "auto", maxHeight: "none", overflow: "visible" })));
    await page.screenshot({ path: join(out, `fame-ip-${i ? 2 : 1}.png`) });
    await page.setViewportSize({ width: 390, height: 844 });
    await se(() => document.querySelectorAll(".phone, .ph-screen, .ph-body, #panel").forEach((e) => e.removeAttribute("style")));
  }
  // ---- one is hung with a finger ----
  await shut();
  await to(noon(75) + 6 * 60 + 30, [24.5, 20.5], {});
  await phone("balkon");
  await page.locator("[data-ph^='sec:cay']").tap();
  await page.waitForTimeout(120);
  await look("three ways to say it", "ton", SIZES);
  await page.locator("[data-ph='as:cay:1']").tap();
  await page.waitForTimeout(150);
  assert.equal(await se(() => window.__se.world().player.un.as.length), 1);
  await look("just hung", "asildi", SMALL);
  await shut();

  // ---- everything that comes of being looked at ----
  await to(noon(80) + 60, [24.5, 20.5], { as: [{ id: 1, k: "kedi", ton: 0, m: noon(79), q: 0.6, n: 300, y: [] }] }, {});
  await se(() => (window.__se.world().player.love.exes = ["selin"]));
  for (const t of GOREN) await scene(`goren:${t.id}`, t.id, { patron: "ekran", anne: "anne" }[t.id] ?? "");
  for (const t of LINC) await scene(`linc:${t.id}`, t.id);
  for (const t of REKLAM) await scene(`reklam:${t.id}`, t.id, t.id === "semsiye" ? "kapi" : "");
  for (const t of CANLI) await scene(`canli:${t.id}`, t.id, t.id);
  for (const t of RICASI) await scene(`ricasi:hatice:${t.id}`, t.id);
  for (const t of BENIM) await scene(`biliyor:cemil:${t.id}`, "biliyor");
  await scene("agiz:zeki:ferhat", "agiz", "agiz");
  await scene("duydu:zeki", "duydu", "duydu");
  for (const t of ADAYLAR) await scene(`kibrit:${t.id}`, "bulus", { derin: "bahce", lale: "lale" }[t.id] ?? "");
  await scene("komsu:burak", "bulus");
  await se(() => Object.assign(window.__se.world().player.love, { who: "songul", stage: 4 }));
  await scene("yakalandi:", "yakalandi", "yakalandi");
  await se(() => (window.__se.world().player.un.f.yanM = window.__se.minute() - 100 * 1440));
  for (const t of OLAY) await scene(`yanki:${t.id}`, "olay", t.id === "bank" ? "bank" : "");
  for (const k of Object.keys(KOMSU)) for (let i = 0; i < KOMSU[k].length; i++) await scene(`yanki:nuri:${k}:${i}`, "komsu");
  report.met = met;

  // ---- half a sentence, beside two who are talking ----
  await to(noon(90) + 180, [24.5, 20.5], {});
  await se(() => {
    const w = window.__se.world(),
      m = window.__se.minute();
    w.npcs.forEach((n) => (n.hidden = "away"));
    w.cats.forEach((c) => Object.assign(c, { x: 60, y: 8, path: [], pi: 0 })); // a cat at one's feet comes first
    for (const [id, x] of [["zeki", 26.3], ["ferhat", 27.3]]) Object.assign(w.npcs.find((n) => n.id === id), { hidden: null, x, y: 20.5, path: [], pi: 0, act: { type: "chat", until: m + 60 } });
    w.chats = [{ a: "zeki", b: "ferhat", start: m, until: m + 60, seed: 1, topic: 1 }];
  });
  await page.waitForTimeout(200);
  assert.equal(await se(() => window.__se.target()?.id), "kulak");
  await look("two of them talk", "kulak", SMALL);
  await page.locator("#prompt").tap();
  await page.waitForFunction(() => window.__se.world().player.un.had["kulak:zeki"] !== undefined && !window.__se.world().player.held && window.__se.world().toast, null, { timeout: 60000 });
  assert.match(await se(() => window.__se.world().toast.text), /Yarım duydun|Vitrin boş/);
  // ---- the page of what one knows ----
  await to(noon(91), [24.5, 20.5], { sir: ["zeki", "sami", "burak", "nuri"].map((id, i) => ({ id, m: 100, st: i === 3 ? 1 : 2, ...(i === 1 ? { bilir: 1 } : {}) })), ric: { hatice: 93 } });
  await se(() => Object.assign(window.__se.world().npcs.find((n) => n.id === "zeki"), { mem: [{ k: "yardim", v: 7, m: window.__se.minute() - 1440 }] }));
  await se(() => window.__se.open("svc:canta"));
  await page.waitForTimeout(120);
  await page.locator('#panel [data-svc="go:sir"]').tap();
  await page.waitForTimeout(120);
  assert.match(await page.textContent("#panel"), /mercimeğinin paketten/);
  await look("what one knows", "sirlar");
  await shut();
  await se(() => {
    const w = window.__se.world();
    Object.assign(w.npcs.find((n) => n.id === "zeki"), { hidden: null, x: 25.6, y: 20.5, path: [], pi: 0, act: { type: "idle", until: window.__se.minute() + 600 } });
    window.__se.talk("zeki");
  });
  await page.waitForTimeout(250);
  await look("somebody whose secret one knows", "yuzune", SMALL);
  await page.locator("#talk-opts button").filter({ hasText: "Kimseye söylemem" }).tap();
  await page.waitForTimeout(200);
  assert.ok(await se(() => window.__se.world().player.un.sir.find((s) => s.id === "zeki").bilir === 1));
  await se(() => (window.__se.world().convo = null));

  // ---- the matchbox: joining, a card, two things written ----
  await to(noon(95), [24.5, 20.5], {}, {});
  await se(() => Object.assign(window.__se.world().player.love, { who: null, stage: 0, exes: [] }));
  await phone("kibrit");
  await look("before one has joined", "", SMALL);
  await page.locator("[data-ph='kayit']").tap();
  await page.waitForTimeout(150);
  await look("a card", "kart", SIZES);
  await se(() => Object.assign(window.__se.world().player.un.kibrit, { st: 1, bu: "derin" }));
  await phone("kibrit");
  await page.locator("[data-ph='yaz:1']").tap();
  await page.waitForTimeout(120);
  await look("something has been written", "yazi", SIZES);
  await se(() => Object.assign(window.__se.world().player.un.kibrit, { st: 2, m: window.__se.minute() + 1440 }));
  await phone("kibrit");
  await look("an evening agreed on", "", SMALL);
  await se(() => Object.assign(window.__se.world().player.un.kibrit, { st: 0, bu: "", next: window.__se.minute() + 4000 }));
  await phone("kibrit");
  await look("an empty box", "", SMALL);
  await shut();

  // ---- the paper: shut, bought, wrong, put right ----
  for (const [i, h] of HABERLER.entries()) {
    if (i === 0) await to(noon(102), [24.5, 20.5], { posta: { n: 4, m: noon(100), al: 0, ben: { id: "is", m: 0, yan: 1 }, kose: 0, oku: 0 } });
    await se(([id]) => Object.assign(window.__se.world().player.un.posta, { ben: { id, m: 0, kim: "hatice", n: 1234, yan: 1 }, al: 4 }), [h.id]);
    await se(() => window.__se.open("journal", "gazete"));
    const t = await page.textContent("#panel");
    assert.doesNotMatch(t, /[{}]|undefined|NaN/, h.id);
    assert.match(t, /DARAMCIK POSTASI/);
    await look(`the paper: ${h.id}`, i === 0 ? "posta" : "", i === 0 ? SIZES : SMALL);
  }
  await page.locator("[data-posta='duzelt']").tap();
  await page.waitForTimeout(120);
  assert.match(await page.textContent("#panel"), /Mürettip/);
  await se(() => (window.__se.world().player.un.posta.al = 0));
  await se(() => window.__se.open("journal", "gazete"));
  await look("a number one has not got", "kapali", SMALL);
  await page.locator("[data-posta='al']").tap();
  await page.waitForTimeout(120);
  assert.equal(await se(() => window.__se.world().player.un.posta.al), 4);
  await shut();
  await ctx.close();
  return { ...report, looked, problems, errors: errs };
}
