// A crew, its corners and what the street says, used the way a hand uses them: run by bot.mjs. The pages of the crew are
// measured at every size of phone; somebody is sent to stand at a corner and does; a raid is answered from the message it
// comes in, met on the spot and fought; a neighbour with a great deal to say is still a list that fits a small screen.
import assert from "node:assert/strict";
import { join } from "node:path";
import { SIZES, audit } from "./phone.mjs";
import { life } from "./road.mjs";

export async function crewChecks(browser, base, out) {
  const report = {},
    ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true }),
    { page, errs, se } = await life(ctx, base, true),
    problems = [];
  let looked = 0;
  const look = async (label) => {
    await page.waitForTimeout(260);
    for (const [width, height] of SIZES) {
      await page.setViewportSize({ width, height });
      await page.waitForTimeout(60);
      looked++;
      for (const b of await se(audit)) problems.push(`${label} at ${width}×${height}: ${b}`);
    }
    await page.setViewportSize({ width: 390, height: 844 });
  };
  // nobody yet: the page says what it would take
  await se(() => window.__se.phone("tayfa"));
  assert.match(await page.textContent("#panel"), /Adın henüz yetmiyor/);
  assert.equal(await page.locator(".ph-turfs button").count(), 4);
  await look("the crew page of somebody with no name");
  // six people, two quarters, everything that can be written about them
  await se(() => {
    const w = window.__se.world(),
      p = w.player,
      m = window.__se.minute();
    p.law.racon = 88;
    p.stats.nufuz = 60;
    for (const [id, sadik, job, turf, x] of [["baris", 82, "nobet", "carsi", {}], ["mahmut", 64, "nobet", "rihtim", {}], ["ferhat", 44, "topla", "carsi", {}], ["kamil", 27, "baski", "selvili", { borc: 2 }], ["erkan", 12, "bos", "carsi", { out: m + 4000, why: "icerde" }], ["yusuf", 55, "nobet", "carsi", { out: m + 4000, why: "yara" }]]) {
      w.npcs.find((n) => n.id === id).rel.player = 55;
      p.crew.hands.push({ id, sadik, ucret: 140, job, turf, since: 100, usta: 3, out: 0, why: "", borc: 0, goz: 0, ...x });
      if (!p.phone.who.includes(id)) p.phone.who.push(id);
    }
    p.crew.name = "Rıhtım Çocukları";
    p.crew.kasa = 12345.5;
    p.crew.how = { carsi: "koru", rihtim: "harac" };
    w.turf.carsi = { who: "sen", grip: 100 };
    w.turf.rihtim = { who: "sen", grip: 8 };
    for (let i = 0; i < 8; i++) p.crew.log.push({ m: m - 900 * (8 - i), text: "Değirmenaltı: Pazarcı Bayram'ı dövmüşler; üç gün evde yatacak." });
  });
  await se(() => window.__se.phone("tayfa"));
  assert.equal(await page.locator('[data-ph^="adam:"]').count(), 6);
  await look("the crew page, full");
  await page.screenshot({ path: join(out, "phone-crew.png") });
  await page.locator('[data-ph="adam:kamil"]').tap();
  await look("one of the crew");
  // sent to a corner, by touch
  await page.locator('[data-ph="gorev:kamil:nobet"]').tap();
  await page.locator('[data-ph="yer:kamil:rihtim"]').tap();
  assert.deepEqual(await se(() => window.__se.world().player.crew.hands.filter((h) => h.id === "kamil").map((h) => [h.job, h.turf])[0]), ["nobet", "rihtim"]);
  await page.screenshot({ path: join(out, "phone-hand.png") });
  for (const t of ["carsi", "degirmen"]) {
    await se((id) => window.__se.phone("bolge", id), t);
    await look(`the quarter ${t}`);
  }
  // the corners, whoever holds them
  for (const [x, y, who] of [[35.4, 13.9, "sen"], [60.5, 23, "keten"], [101.5, 13.8, ""]]) {
    await se(([x, y, who]) => {
      const w = window.__se.world();
      Object.assign(w.player, { x, y });
      if (!who) w.turf.selvili = { who: "", grip: 0 };
      window.__se.skipTo(1140);
      w.convo = null;
      Object.assign(w.player, { x, y, hunger: 10, energy: 90 });
      window.__se.open("svc:kose");
    }, [x, y, who]);
    assert.match(await page.textContent("#panel h2"), /köşesi/);
    await look(`a corner held by ${who || "nobody"}`);
  }
  await page.locator("#panel .x").tap();
  // a raid: a message, an answer, a place to be, and a fight there
  await se(() => {
    const w = window.__se.world(),
      p = w.player,
      m = window.__se.minute(),
      ph = p.phone;
    p.x = 30.5;
    p.y = 21.5;
    w.npcs.forEach((n) => (n.hidden = n.hidden ?? "away"));
    w.turf.rihtim = { who: "sen", grip: 30 };
    p.crew.raid = { turf: "rihtim", by: "keten", m: m + 9, men: 2, st: "yolda", told: true, come: false };
    ph.msgs.push({ id: ph.next++, from: "mahmut", m, text: "Ketenciler Rıhtım'a iniyor. 2 kişiler. Birazdan köşedeler.", kind: "tayfa", ref: "baskin", opts: [{ id: "gel", label: "Geliyorum" }, { id: "tut", label: "Siz tutun" }, { id: "cekil", label: "Çekilin, uğraşmayın" }], until: m + 9 });
  });
  await page.waitForSelector("#ping:not([hidden])", { timeout: 5000 });
  await page.tap("#ping");
  await page.waitForSelector(".phone .ph-act.reply");
  await look("a raid announced");
  await page.locator(".ph-act.reply").first().tap();
  assert.equal(await se(() => window.__se.world().player.crew.raid.come), true);
  await page.tap('.ph-nav [data-ph="kapa"]');
  await page.waitForFunction(() => /köşesini tut/.test(document.querySelector("#goal")?.textContent ?? ""), null, { timeout: 4000 });
  await page.waitForTimeout(900);
  await look("a raid on its way");
  await page.screenshot({ path: join(out, "phone-raid.png") });
  await se(() => window.__se.sakin(false)); // they strike first
  await page.tap("#goal"); // the card walks there
  await page.waitForFunction(() => window.__se.world().fight?.why === "baskin", null, { timeout: 30000 }).catch(async () => assert.fail(`nobody came to blows: ${JSON.stringify(await se(() => { const w = window.__se.world(), p = w.player; return [window.__se.minute(), p.crew.raid, w.turf.rihtim, p.x, p.y, p.held, p.sleepUntil, w.convo?.npc, w.fight?.why, window.__se.venue(), p.crew.log.slice(-2)]; }))}`));
  await page.waitForSelector("#panel > .fight");
  await se(() => window.__se.sakin(true));
  await page.waitForTimeout(500);
  await page.screenshot({ path: join(out, "phone-raid-fight.png") });
  await look("a fight for a corner");
  await se(() => {
    const w = window.__se.world();
    w.fight.hp = 1;
    w.player.rpg.attr.beden = 10;
  });
  for (let k = 0; k < 20 && !(await se(() => window.__se.world().fight?.done)); k++) {
    await page.locator('[data-move="vur"]').tap();
    await page.waitForTimeout(700);
  }
  assert.equal(await se(() => window.__se.world().fight?.done), "yendi");
  assert.ok((await se(() => window.__se.world().turf.rihtim.grip)) > 30, "the corner is held");
  await page.waitForTimeout(900);
  await page.locator('[data-a="fightclose"]').tap();
  // somebody with everything to say at once
  await se(() => {
    const w = window.__se.world(),
      p = w.player,
      n = w.npcs.find((q) => q.id === "hatice");
    window.__se.skipTo(780);
    // a night spent standing at one's corner has its own dangers (the same people may well come back), and rain sends whoever
    // sits outside home: what is looked at here is the list, so that morning is a quiet and a dry one
    // (nor does anything else the morning may have brought stand between the two: a chase, a scene in the street, a dog, a question)
    Object.assign(w, { convo: null, fight: null, chase: null, olay: null });
    Object.assign(p, { held: null, sleepUntil: 0, on: null, seat: null });
    p.career.at = null;
    w.dogs?.forEach((c) => (c.x = 90));
    p.crew.raid = null;
    window.__se.rain(false);
    w.cats.forEach((c) => (c.x = 90));
    p.inv.erzak = 3;
    w.npcs.forEach((q) => q.id !== "hatice" && (q.hidden = "away"));
    Object.assign(n, { x: 22.5, y: 14.5, hidden: null, tram: null, path: [], pi: 0, goal: null, act: { type: "tea", until: window.__se.minute() + 60 }, knows: [901], aim: { ...n.aim, told: 1 } });
    n.rel.player = 26;
    w.talk.list.push({ id: 901, k: "kavga", who: "sen", text: "Kavga çıkarmışsın.", m: window.__se.minute(), v: -6 }, { id: 902, k: "dert:okan", who: "okan", text: "Okan Bey istifa etmiş.", m: window.__se.minute(), v: 2 });
    w.talk.heard.push(902);
    p.phone.who = p.phone.who.filter((id) => id !== "hatice");
    p.met.hatice = { n: 3, day: 0, facts: 0, small: -1, news: -1 };
    Object.assign(p, { x: 23.4, y: 14.5, hunger: 10, energy: 90 });
  });
  await page.waitForFunction(() => window.__se.target()?.id === "hatice", null, { timeout: 4000 });
  await page.waitForTimeout(200);
  await page.tap("#prompt");
  await page.waitForSelector("#talk:not([hidden])");
  const ids = await page.locator("[data-opt]").evaluateAll((l) => l.map((e) => e.dataset.opt));
  for (const id of ["laf:akla", "laf:yay", "dert:ver", "small", "news", "bye"]) assert.ok(ids.includes(id), `${id} is among ${ids.join(" ")}`);
  await look("a neighbour with a great deal to say");
  await page.screenshot({ path: join(out, "phone-talk-long.png") });
  await page.locator('[data-opt="bye"]').tap();
  // eleven stories in the book
  await se(() => window.__se.open("journal", "stories"));
  assert.equal(await page.locator("#panel .story").count(), 11);
  await look("the stories");
  await page.locator("#panel .x").tap();
  assert.deepEqual(problems, [], problems.join("\n"));
  assert.deepEqual([...errs, ...(await se(() => window.__se.errors()))], [], "no errors with a crew");
  report.looks = looked;
  await ctx.close();
  return report;
}
