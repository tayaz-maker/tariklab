// Kaybolanlar Kulübü on the real page: the laundry by day, the light in the seventh machine, an ear to the glass, the question at the hatch, the room
// behind it, a night at the microphone, the third line, the lady with the noise book, and something from the shelf that is somebody's.
import assert from "node:assert/strict";
import { SIZES, audit } from "./phone.mjs";
import { life } from "./road.mjs";

export async function kayipChecks(browser, base, out) {
  const problems = [];
  let looked = 0;
  const ctx = await browser.newContext({ viewport: { width: 390, height: 632 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true }),
    { page, errs, se } = await life(ctx, base, true),
    look = async (label, picture) => {
      for (const [width, height] of [[390, 632], ...SIZES]) {
        await page.setViewportSize({ width, height });
        await page.waitForTimeout(60);
        looked++;
        for (const b of await se(audit)) problems.push(`${label} at ${width}×${height}: ${b}`);
        if (height === 632 || width === 320) await page.screenshot({ path: `${out}/kayip-${picture}-${width}.png` });
      }
      await page.setViewportSize({ width: 390, height: 632 });
      await page.waitForTimeout(80);
    },
    shut = async () => {
      for (let i = 0; i < 4 && (await se(() => !document.querySelector("#panel").hidden)); i++) await page.keyboard.press("Escape");
    },
    // before the laundry, at this minute of the day
    before = (tod) => se((t) => {
      const s = window.__se, w = s.world(), p = w.player;
      s.skipTo(t);
      Object.assign(p, { x: 115.5, y: 20.5, seat: null, held: null, sleepUntil: 0, hunger: 10, energy: 95, thirst: 0, fx: 0, fy: -1 });
      w.convo = null;
    }, tod),
    press = async (id) => {
      const b = page.locator(`#panel [data-svc="${id}"]`);
      await b.scrollIntoViewIfNeeded();
      await b.tap();
      await page.waitForTimeout(350);
    },
    answer = async (label, picture, pick) => {
      await page.waitForFunction(() => window.__se.world().player.career.at?.k === "kulup" && document.querySelector('#panel [data-w^="yol:"]'), null, { timeout: 30000 });
      await page.waitForTimeout(250);
      if (picture) await look(label, picture);
      await page.locator('#panel [data-w^="yol:"]').nth(pick).tap();
      await page.waitForTimeout(350);
      const on = page.locator('#panel [data-w="kapat"]');
      if (await on.count()) await on.tap();
      await page.waitForTimeout(250);
    };
  await se(() => window.__se.git("kadikoy"));
  await before(13 * 60);
  await page.waitForTimeout(500);
  assert.equal(await se(() => window.__se.target().id), "kopuk");
  await look("the laundry by day", "gunduz");
  await se(() => window.__se.open("svc:kopuk"));
  await page.waitForTimeout(300);
  assert.doesNotMatch(await page.textContent("#panel"), /Kaybolanlar/);
  await look("the counter by day", "tezgah");
  await press("kutu");
  await look("the box of odd socks", "kutu");
  await shut();
  for (let i = 0; i < 3; i++) {
    await before(20 + i);
    await page.waitForTimeout(300);
    if (!i) await look("the light in the seventh machine", "gece");
    await se(() => window.__se.open("svc:kopuk"));
    await page.waitForTimeout(250);
    if (!i) await look("the counter at night", "cam");
    await press("dinle");
    if (i === 2) await look("what is heard through the glass", "dinle");
    await shut();
    await se(() => (window.__se.world().player.sleepUntil = 0));
    await before(12 * 60);
  }
  await before(25);
  await se(() => window.__se.open("svc:kopuk"));
  await page.waitForTimeout(250);
  await press("kapak");
  await answer("the question at the hatch", "kapi", 0);
  await page.waitForTimeout(600);
  assert.equal(await se(() => window.__se.venue()), "kad.camasir");
  assert.match(await page.textContent("#mini-label"), /Kaybolanlar Kulübü/);
  assert.equal(await page.textContent("#clock"), "··:··");
  await se(() => Object.assign(window.__se.world().player, { x: 114.5, y: 16.4 }));
  await page.waitForTimeout(400);
  await look("the room", "oda");
  await se(() => window.__se.open("svc:kayip"));
  await page.waitForTimeout(300);
  await look("the table inside", "masa");
  await press("mikrofon");
  await answer("the first caller", "arayan", 0);
  await answer("the second caller", "arayan2", 1);
  await answer("the third caller", "arayan3", 2);
  await se(() => (window.__se.world().player.kayip.yayin = 2));
  for (const [i, name] of [[0, "sessiz"], [2, "sessiz3"], [3, "son"]]) {
    await se((n) => {
      const w = window.__se.world();
      w.player.kayip.sessiz = n;
      w.player.career.at = n < 3 ? { k: "kulup", id: "sessiz", what: String(n), m: window.__se.minute() } : { k: "kulup", id: "son", m: window.__se.minute() };
    }, i);
    await answer(`the third line, ${name}`, name, name === "son" ? 1 : 0);
  }
  await se(() => window.__se.open("svc:kayip"));
  await page.waitForTimeout(300);
  await press("plak:1");
  await press("al:duduk");
  await look("something from the shelf", "raf");
  await shut();
  // and back to whoever it belongs to
  await se(() => {
    const s = window.__se, w = s.world(), n = w.npcs.find((q) => q.id === "kad.sakir");
    s.skipTo(13 * 60);
    Object.assign(n, { hidden: null, x: 50.5, y: 11.5, path: [], pi: 0 });
    Object.assign(w.player, { x: 51.3, y: 11.5, seat: null, held: null, sleepUntil: 0, hunger: 10, energy: 95 });
    s.talk("kad.sakir");
  });
  await page.waitForTimeout(500);
  await look("whose it is", "kimin");
  await page.getByText(/Bu senin mi/).first().tap();
  await page.waitForTimeout(400);
  assert.deepEqual(await se(() => window.__se.world().player.kayip.raf), ["duduk"]);
  await look("its owner", "sahibi");
  const errors = errs.slice();
  await ctx.close();
  return { looked, problems, errors };
}
