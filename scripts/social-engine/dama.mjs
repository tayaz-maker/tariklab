// A yellow car and a chequered moped, called and ridden with a finger: run by bot.mjs and tour.mjs. A place is pressed on the telephone; the car comes down the
// hill by itself and stands at the kerb; the big button gets one in; the street goes by; it is paid for and gone. Everything a driver may bring up is put on
// the page and looked at; the moped is hired, ridden and left, and its clock with it.
import assert from "node:assert/strict";
import { join } from "node:path";
import { YOLLUK } from "../../src/games/social-engine/world/street/dama.ts";
import { SIZES, audit } from "./phone.mjs";
import { life } from "./road.mjs";
import { misread } from "./worst.mjs";

const SMALL = [[320, 568], [667, 375]],
  DAY = 1440;

export async function damaChecks(browser, base, out) {
  const problems = [];
  let looked = 0;
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
  await ctx.clock.install();
  // life() wraps resizing in a wait for requestAnimationFrame. With the clock stopped we must
  // first turn the screen, then supply those frames ourselves, including a full HUD update.
  let resize;
  ctx.once("page", (p) => { resize = p.setViewportSize.bind(p); });
  const { page, errs, se } = await life(ctx, base, true),
    turn = async (size, controlled) => {
      if (!controlled) return page.setViewportSize(size);
      await resize(size);
      await page.clock.runFor(160);
    },
    look = async (label, picture = "", sizes = SIZES, controlled = false) => {
      await page.waitForTimeout(sizes === SMALL ? 40 : 220);
      for (const [width, height] of sizes) {
        await turn({ width, height }, controlled);
        await page.waitForTimeout(sizes === SMALL ? 30 : 70);
        looked++;
        for (const b of [...(await se(audit)), ...(await se(misread))]) problems.push(`${label} at ${width}×${height}: ${b}`);
      }
      await turn({ width: 390, height: 844 }, controlled);
      if (picture) await page.screenshot({ path: join(out, `dama-${picture}.png`) });
    },
    put = (x, y, more = {}) => se(([x, y, more, DAY]) => {
      const w = window.__se.world(),
        p = w.player;
      w.tick = (20 * DAY + 11 * 60 - 300) * 20;
      w.toast = w.convo = null;
      w.weather = { kind: "clear", from: 0, to: 0 };
      Object.assign(p, { x, y, money: 400, hunger: 10, energy: 90, held: null, sleepUntil: 0, seat: null });
      window.__sus();
      p.rent.due = 1e12;
      p.career.at = null;
      p.done.adim = 1;
      Object.assign(p, more);
    }, [x, y, more, DAY]),
    phone = async () => {
      await page.locator('.keys button[data-key="KeyT"]').tap();
      await page.waitForSelector("#panel .phone");
      if (await page.locator('#panel [data-ph="app:home"]').count()) await page.locator('#panel [data-ph="app:home"]').first().tap();
      await page.locator('#panel [data-ph="app:arac"]').first().tap();
      await page.waitForSelector("#panel .dama");
    },
    away = async () => {
      await page.locator('#panel [data-ph="kapa"]').tap();
      await page.waitForSelector("#panel", { state: "hidden" });
    };

  // ---- called ----
  await put(60.5, 12.6);
  await page.waitForTimeout(300);
  await phone();
  await look("where to", "yer");
  for (let i = 0; i < 12 && !(await se(() => !!window.__se.world().taksi)); i++) await page.locator('#panel [data-ph="dama:d1"]').tap();
  assert.match(await page.textContent("#panel .ph-said"), /34 DMA/);
  await look("somebody is on their way", "yolda", SMALL);
  await away();
  await se(() => window.__se.speed(6));
  await page.waitForFunction(() => window.__se.world().taksi?.st === "bekler", null, { timeout: 60000 });
  await se(() => window.__se.speed(1));
  // The car waits six game minutes and the ride itself lasts only a few seconds. On a busy
  // browser, measuring two layouts and taking a picture could outlast either of them.
  await page.clock.pauseAt(await se(() => Date.now() + 60000));
  assert.equal(await se(() => window.__se.world().taksi?.st), "bekler");
  await se(() => {
    const w = window.__se.world(),
      c = w.taksi.c;
    w.taksi.sordu = w.taksi.oldu = 1;
    for (const [dx, dy] of [[0, 1.1], [0, -1.1], [1.1, 0], [-1.1, 0]]) if (window.__se.free(c.x + dx, c.y + dy)) return Object.assign(w.player, { x: c.x + dx, y: c.y + dy });
  });
  await page.clock.runFor(400);
  await look("it stands at the kerb", "kapida", SMALL, true);
  await page.tap("#prompt");
  await page.waitForFunction(() => window.__se.world().player.held === "taksi", null, { timeout: 5000 });
  const from = await se(() => window.__se.world().player.x);
  await page.clock.runFor(900);
  await look("the street goes by", "surus", SMALL, true);
  assert.equal(await se(() => window.__se.world().taksi?.st), "tasir");
  assert.equal(await se(() => window.__se.world().player.held), "taksi");
  // since V2 one sits in the back seat meanwhile: the picture stands where the dark screen stood, and the label is still kept behind it
  assert.ok(await page.locator("#gecit canvas").isVisible());
  assert.equal(await se(() => window.__se.gecit()?.tur), "taksi");
  assert.match(await page.textContent("#sleep-label"), /Taksidesin/);
  await page.clock.resume();
  await page.waitForFunction(() => window.__se.world().player.held !== "taksi", null, { timeout: 60000 });
  assert.ok(Math.abs((await se(() => window.__se.world().player.x)) - from) > 20, "it is somewhere else");
  assert.ok((await se(() => window.__se.world().player.money)) < 400);

  // ---- whatever a driver may bring up ----
  for (const q of YOLLUK) {
    const text = await se(([id]) => {
      const w = window.__se.world(),
        p = w.player;
      w.taksi ??= { st: "gider", who: 0, c: { id: 9000, k: "araba", x: 60, y: 12, a: 0, v: 0, fuel: 1, cond: 100, col: 6, how: "other", tax: 0 }, at: [60, 12], to: [24, 12], yol: [[24, 12]], ad: "İskele Meydanı", m: 0, son: 1e9, ucret: 8.75 };
      w.taksi.who = id.length % 8;
      p.career.at = { k: "un", id: `taksi:${id}`, m: window.__se.minute(), what: id, step: 0, score: 1 };
      window.__se.open("mesai");
      return document.querySelector("#panel").textContent;
    }, [q.id]);
    assert.match(text, /34 DMA/, q.id);
    assert.doesNotMatch(text, /[{}]|undefined|NaN/, q.id);
    await look(`the driver: ${q.id}`, q.id === "cuzdan" ? "cuzdan" : "", q.id === "cuzdan" ? SIZES : SMALL);
    await se(() => {
      window.__se.world().player.career.at = null;
      window.__se.open("mesai");
    });
  }
  for (let i = 0; i < 4 && (await page.locator("#panel").isVisible()); i++) await page.keyboard.press("Escape");

  // ---- by the minute ----
  await se(() => delete window.__se.world().taksi);
  await put(63.5, 25.6, { on: null, licence: { st: 3, at: 0 } }); // (it stands in front of the police station: with a licence, then)
  // (whoever happens to stand on that very spot is spoken to first, as in any street: they have walked on)
  await se(() => {
    const w = window.__se.world(), p = w.player;
    for (const n of w.npcs) if (!n.hidden && Math.hypot(n.x - p.x, n.y - p.y) < 3) Object.assign(n, { x: p.x + 9, path: [], pi: 0, goal: null });
  });
  await page.waitForFunction(() => window.__se.target()?.id.startsWith("kareli:"), null, { timeout: 5000 });
  await page.tap("#prompt");
  await page.waitForFunction(() => window.__se.world().player.on !== null, null, { timeout: 5000 });
  // about the helmet
  if (await page.waitForSelector("#panel .an-yol [data-w^='yol:']", { timeout: 3000 }).catch(() => null)) {
    await page.locator("#panel .an-yol [data-w^='yol:']").first().tap();
    await page.locator("#panel [data-w='kapat']").tap();
  }
  await page.screenshot({ path: join(out, "dama-moped.png") });
  await se(() => window.__se.speed(8));
  await page.waitForTimeout(1500);
  await se(() => window.__se.speed(1));
  await page.tap("#prompt"); // off it again
  await page.waitForFunction(() => window.__se.world().player.on === null, null, { timeout: 5000 });
  await phone();
  assert.match(await page.textContent("#panel .dama"), /Kareli moped sende/);
  await look("the clock of the moped", "saat", SMALL);
  await page.locator('#panel [data-ph="karelibirak"]').tap();
  assert.match(await page.textContent("#panel .ph-said"), /dakika/);
  assert.equal(await se(() => window.__se.world().player.cars.length), 0);
  await away();
  await ctx.close();
  return { tales: YOLLUK.length, looked, problems, errors: errs };
}
