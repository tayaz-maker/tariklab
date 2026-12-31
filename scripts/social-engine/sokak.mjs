// A word across the pavement, by thumb and by key: run by bot.mjs and tour.mjs. The small button comes out while somebody can hear, brings out the words, and
// they stand over the two heads; two who shout are talked down; a jacket is held open and the street empties; on a keyboard it is Q and a number.
import assert from "node:assert/strict";
import { join } from "node:path";
import { SIZES, audit } from "./phone.mjs";
import { life } from "./road.mjs";
import { misread } from "./worst.mjs";

const DAY = 1440,
  AT = [30.5, 15.5];
/** A quiet noon, the player in the open, and whoever is wanted standing about: [who, how far to the right, how far down, how fond of the player]. */
const SCENE = ([AT, DAY, folk, more]) => {
  const w = window.__se.world(),
    p = w.player;
  w.tick = (9 * DAY + 12 * 60 - 300) * 20;
  w.toast = w.convo = w.fight = w.chase = null;
  w.chats = [];
  delete w.soz;
  delete w.kacis;
  w.weather = { kind: "clear", from: 0, to: 0 };
  Object.assign(p, { x: AT[0], y: AT[1], money: 400, hunger: 10, energy: 90, held: null, sleepUntil: 0, seat: null, on: null });
  p.law.heat = 0;
  window.__sus();
  p.rent.due = 1e12;
  p.career.at = null;
  p.done.adim = 1;
  Object.assign(p, more);
  const m = window.__se.minute();
  for (const n of w.npcs) {
    const at = folk.find((f) => f[0] === n.id);
    Object.assign(n, { hidden: at ? null : n.home, path: [], pi: 0, goal: null, tram: null, act: { type: at ? "idle" : "rest", until: m + 90, data: undefined, spot: undefined } });
    if (!at) continue;
    Object.assign(n, { x: AT[0] + at[1], y: AT[1] + at[2], fx: at[1] > 0 ? -1 : 1, fy: 0 });
    n.rel.player = at[3] ?? 0;
  }
};

export async function sokakChecks(browser, base, out) {
  const problems = [];
  let looked = 0;
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true }),
    { page, errs, se } = await life(ctx, base, true),
    put = (folk, more = {}) => se(SCENE, [AT, DAY, folk, more]),
    look = async (label, picture = "", sizes = SIZES, more = async () => {}) => {
      for (const [width, height] of sizes) {
        await page.setViewportSize({ width, height });
        await page.waitForTimeout(90);
        await more();
        looked++;
        for (const b of [...(await se(audit)), ...(await se(misread))]) problems.push(`${label} at ${width}×${height}: ${b}`);
      }
      await page.setViewportSize({ width: 390, height: 844 });
      if (picture) await page.screenshot({ path: join(out, `sokak-${picture}.png`) });
    },
    out2 = async () => {
      // the words fold up again by themselves after a while: on a slow machine between the look and the tap, which then only opens what was to be read
      for (let i = 0; i < 6 && !(await page.locator("#soz .soz-ler").isVisible()); i++) {
        await page.tap("#soz [data-s='ac']", { timeout: 3000 }).catch(() => {});
        await page.waitForSelector("#soz .soz-ler", { timeout: 1500 }).catch(() => {});
      }
      await page.waitForSelector("#soz .soz-ler", { timeout: 5000 });
    };

  // ---- by thumb ----
  await put([]);
  await page.waitForTimeout(700);
  assert.ok(await page.locator("#soz").isHidden(), "nobody about: no button");
  await put([["emre", 1.7, 0, 40]]);
  await page.waitForSelector("#soz .soz-ac");
  await look("somebody can hear", "dugme");
  await out2();
  assert.deepEqual(await page.locator("#soz [data-s]").evaluateAll((l) => l.map((b) => b.dataset.s)), ["selam", "satas"]);
  await look("the words are out", "sozler", SIZES, out2);
  await out2();
  await page.tap("#soz [data-s='selam']");
  const said = await se(() => ({ soz: window.__se.world().soz, rel: window.__se.world().npcs.find((n) => n.id === "emre").rel.player }));
  assert.ok(said.soz?.ben && said.soz.o && said.rel > 40, JSON.stringify(said));
  await page.waitForTimeout(1300);
  await page.screenshot({ path: join(out, "sokak-selam.png") });
  // it goes away by walking on
  await out2();
  await se(() => (window.__se.world().player.x -= 9));
  await page.waitForSelector("#soz .soz-ler", { state: "hidden", timeout: 4000 });

  // ---- between two ----
  await put([["sami", 1.6, 0, 12], ["nurettin", 3, 0.2, 12]]);
  await se(() => {
    const w = window.__se.world(),
      m = window.__se.minute(),
      [a, b] = ["sami", "nurettin"].map((id) => w.npcs.find((n) => n.id === id));
    a.rel[b.id] = b.rel[a.id] = -40;
    w.chats = [{ a: a.id, b: b.id, start: m - 1, until: m + 12, topic: 0, seed: 3 }];
    w.player.rpg.attr.karizma = 9;
  });
  await page.waitForTimeout(250);
  await out2();
  await look("between two", "arada", [[320, 568], [667, 375]], out2);
  for (let i = 0; i < 6 && !(await se(() => window.__se.world().player.done.baris)); i++) {
    await out2();
    await page.tap("#soz [data-s='yatistir']");
    await page.waitForTimeout(120);
  }
  assert.equal(await se(() => window.__se.world().player.done.baris), 1, "talked down in the end");
  await page.waitForTimeout(1100);
  await page.screenshot({ path: join(out, "sokak-baris.png") });

  // ---- a jacket held open ----
  const crowd = ["burak", "meltem", "okan", "elif", "nazli", "yusuf", "ismet", "cansu", "ferhat", "ilyas"].map((id, i) => [id, i ? -4.5 + i : 1.4, i ? (i % 3) - 1 : 0, 0]);
  await put(crowd, { inv: { bicak: 1 } });
  await page.waitForTimeout(250);
  await out2();
  await look("with something in the belt", "bel", SIZES, out2);
  await out2();
  await page.tap("#soz [data-s='goster']");
  await page.waitForTimeout(700);
  await page.screenshot({ path: join(out, "sokak-kacis.png") });
  const ran = await se(() => window.__se.world().npcs.filter((n) => n.goal?.type === "kacis").length);
  assert.ok(ran >= 5, `${ran} ran`);
  await se(() => window.__se.speed(4));
  await page.waitForFunction((AT) => window.__se.world().npcs.filter((n) => !n.hidden && Math.hypot(n.x - AT[0], n.y - AT[1]) < 5).length <= 3, AT, { timeout: 30000 });
  await se(() => window.__se.speed(1));
  await page.screenshot({ path: join(out, "sokak-bos.png") });
  await ctx.close();

  // ---- by key ----
  const wide = await browser.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 }),
    { page: desk, errs: errs2, se: se2 } = await life(wide, base, false);
  await se2(SCENE, [AT, DAY, [["tolga", 1.8, 0, 60]], {}]);
  await desk.waitForSelector("#soz .soz-ac");
  await desk.screenshot({ path: join(out, "sokak-masa.png") });
  await desk.keyboard.press("KeyQ");
  await desk.waitForSelector("#soz .soz-ler");
  await desk.screenshot({ path: join(out, "sokak-masa-sozler.png") });
  looked++;
  for (const b of await se2(misread)) problems.push(`the words on a desk: ${b}`);
  await desk.keyboard.press("Digit2");
  assert.ok(await se2(() => window.__se.world().soz?.kim === "tolga" && window.__se.world().player.done.soz === 1), "the second word, by its number");
  // twice the same key is good day; Escape puts them away and does not open the menu
  await desk.keyboard.press("KeyQ");
  await desk.keyboard.press("KeyQ");
  assert.equal(await se2(() => window.__se.world().player.done.soz), 2);
  await desk.keyboard.press("KeyQ");
  await desk.waitForSelector("#soz .soz-ler");
  await desk.keyboard.press("Escape");
  await desk.waitForSelector("#soz .soz-ler", { state: "hidden" });
  assert.ok(await desk.locator("#panel").isHidden(), "Escape did not open the menu as well");
  await wide.close();
  return { looked, problems, errors: [...errs, ...errs2] };
}
