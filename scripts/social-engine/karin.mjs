// "Aç mıyız açıkta mıyız?" Hungry at noon, hungry at three in the morning and hungry without a kuruş, on a telephone: the warning is pressed, one is walked to
// whoever has food, and is fed. Then the list on the map, a counter that does what its trade is for, and an empty cupboard that says where the next comes from.
import assert from "node:assert/strict";
import { join } from "node:path";
import { SIZES, audit } from "./phone.mjs";
import { life } from "./road.mjs";

export async function karinChecks(browser, base, out) {
  const problems = [], viewport = { width: 390, height: 664 },
    ctx = await browser.newContext({ viewport, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }),
    { page, errs, hit, se } = await life(ctx, base, true);
  let looked = 0;
  const look = async (label, name) => {
      for (const [width, height] of SIZES) {
        await page.setViewportSize({ width, height });
        for (const issue of await se(audit)) problems.push(`${label} ${width}×${height}: ${issue}`);
        looked++;
      }
      await page.setViewportSize(viewport);
      await page.screenshot({ path: join(out, `karin-${name}.png`) });
    },
    /** In a quarter, at an hour, with so much in the purse and nothing else to think of. */
    git = async (id, tod, more) => {
      for (let i = 0; i < 3 && (await se(() => !document.querySelector("#panel").hidden)); i++) await page.keyboard.press("Escape");
      await se((q) => window.__se.git(q), id);
      await se(([t, more]) => {
        const s = window.__se, w = s.world(), p = w.player;
        s.speed(1);
        if (s.minute() % 1440 !== t) s.skipTo(t);
        Object.assign(p, { seat: null, held: null, sleepUntil: 0, energy: 90, cold: 0, hunger: 80, money: 60, ...more });
        p.stats.moral = 70;
        p.stats.saglik = 90;
        p.career.at = w.convo = w.toast = w.fight = null;
      }, [tod, more]);
      await page.waitForSelector("#need:not([hidden]) small", { timeout: 6000 });
      return page.textContent("#need");
    },
    /** Pressed, and walked there; at eight times the pace, as a busy machine draws few pictures. */
    yuru = async (what) => {
      // (the warning never stands still: it is pressed where it is)
      if (what === "#need") await page.locator(what).tap({ force: true });
      else await hit(what);
      await se(() => window.__se.speed(8));
    },
    aclik = () => se(() => window.__se.world().player.hunger);

  // ---- at noon: whoever is at a counter ----
  assert.match(await git("uskudar", 13 * 60), /Karnın acıktı\S/);
  await page.screenshot({ path: join(out, "karin-uyari.png") });
  await yuru("#need");
  await page.waitForFunction(() => !!window.__se.world().convo || /mekan:|bufe/.test(document.querySelector("#panel:not([hidden])")?.dataset.page ?? ""), null, { timeout: 60000 });
  await se(() => window.__se.speed(1));
  const was = await aclik();
  if (await se(() => !!window.__se.world().convo)) {
    await page.waitForSelector("#talk-opts .lead");
    assert.match(await page.textContent("#talk-opts .lead"), /al · .*tokluk \+\d+/, "the finger points at the plate, and it says how far it fills one");
    await hit("#talk-opts .lead");
  } else await hit('#panel [data-svc^="is:"]:not([disabled])');
  assert.ok((await aclik()) < was - 13, "fed at noon");

  // ---- at three in the morning, in another country: the window ----
  assert.match(await git("wola", 3 * 60), /Gece büfesi/);
  await yuru("#need");
  await page.waitForSelector('#panel [data-svc="al:zapiekanka"]', { timeout: 60000 });
  await se(() => window.__se.speed(1));
  await look("the window at night", "bufe");
  const gece = await aclik();
  await hit('#panel [data-svc="al:zapiekanka"]');
  assert.ok((await aclik()) <= gece - 40, "fed at three");

  // ---- not a kuruş: the bread somebody has paid for ----
  assert.match(await git("adalar", 3 * 60, { money: 0 }), /Askıda ekmek var/);
  await yuru("#need");
  await page.waitForSelector('#panel [data-svc="askidan"]:not([disabled])', { timeout: 60000 });
  await se(() => window.__se.speed(1));
  const yok = await aclik();
  await hit('#panel [data-svc="askidan"]');
  assert.ok((await aclik()) <= yok - 40 && (await se(() => window.__se.world().player.money)) === 0);
  await look("nothing in the purse", "askida");

  // ---- the map says who is open ----
  await git("besiktas", 13 * 60);
  await se(() => window.__se.open("map"));
  await page.waitForSelector("#panel [data-yemek]");
  const satir = await page.locator("#panel [data-yemek]").allTextContents();
  assert.ok(satir.length >= 5 && satir.every((t) => /tokluk \+\d+/.test(t) && /\d\d:\d\d–\d\d:\d\d|24 saat/.test(t) && /Açık|Kapalı|Az sonra/.test(t)), satir.join(" | "));
  await look("where one eats, on the map", "harita");
  const yer = await se(() => [window.__se.world().player.x, window.__se.world().player.y]);
  await yuru("#panel [data-yemek].acik");
  await page.waitForFunction(([x, y]) => Math.hypot(window.__se.world().player.x - x, window.__se.world().player.y - y) > 1 || !!window.__se.world().convo, yer, { timeout: 20000 });
  await se(() => window.__se.speed(1));

  // ---- a counter with more to it than talk ----
  await git("mokotow", 12 * 60);
  await se(() => {
    const w = window.__se.world(), n = w.npcs.find((q) => q.job?.spot === "w.tamir" && q.area === w.place), [x, y] = window.__se.yeri("w.tamir"), [mx, my] = window.__se.yeri("c.tamir");
    // the mender at his bench, and somebody before it
    Object.assign(n, { x, y, hidden: null, path: [], pi: 0, goal: null, act: { type: "work", until: window.__se.minute() + 600, spot: "w.tamir" } });
    Object.assign(w.player, { x: mx, y: my, hunger: 20 });
    w.convo = null;
  });
  await page.waitForFunction(() => window.__se.target()?.id === "tezgah:mok.tamir", null, { timeout: 8000 });
  await hit("#prompt");
  await page.waitForSelector('#panel [data-svc="lehim"]');
  assert.equal(await page.locator("#panel [data-svc]:not([data-svc^='go:'])").count(), 4, "what is this shop's alone, and the three of its trade");
  await look("a mender's counter", "tezgah");
  await hit('#panel [data-svc="lehim"]');
  await page.waitForFunction(() => window.__se.world().player.sleepUntil > 0 || window.__se.world().player.done["tz:mok.tamir:lehim"] !== undefined, null, { timeout: 8000 });

  // ---- a barber elsewhere is not Berber Cemil, and he has a shop of his own to walk into: he is at his chair and the page is his ----
  await git("konak", 12 * 60);
  const usta = await se(() => {
    const w = window.__se.world(), n = w.npcs.find((q) => q.job?.spot === "w.berber" && q.area === w.place), [x, y] = window.__se.yeri("w.berber"), [mx, my] = window.__se.yeri("c.berber");
    Object.assign(n, { x, y, hidden: null, path: [], pi: 0, goal: null, act: { type: "work", until: window.__se.minute() + 600, spot: "w.berber" } });
    Object.assign(w.player, { x: mx, y: my, hunger: 20 });
    w.convo = null;
    return n.name;
  });
  assert.doesNotMatch(usta, /Cemil/);
  await page.waitForFunction(() => window.__se.target()?.id === "berber", null, { timeout: 8000 });
  await look("a barber's shop in another quarter", "berber-oda");
  await hit("#prompt");
  await page.waitForSelector("#panel [data-svc]");
  assert.equal(await page.textContent("#panel h2"), "Keser Saç");
  assert.doesNotMatch(await page.textContent("#panel"), /Cemil/);
  assert.equal(await page.locator("#panel img.masa").count(), 0, "who stands in the room needs no picture of it");
  await look("his page", "berber");

  // ---- where the house is too narrow for a room, the page has the name of the house and a look inside ----
  await git("besiktas", 12 * 60);
  await se(() => window.__se.open("svc:terzi"));
  await page.waitForSelector("#panel img.masa");
  assert.equal(await page.textContent("#panel h2"), "Pens Terzisi");
  assert.doesNotMatch(await page.textContent("#panel"), /Arif/);
  await look("a tailor in a narrow house", "terzi");

  // ---- and at home the cupboard is empty ----
  await se(() => window.__se.git("daramcik"));
  await se(() => {
    const s = window.__se, w = s.world(), p = w.player, [x, y] = s.home(true);
    Object.assign(p, { x, y, seat: null, held: null, sleepUntil: 0, hunger: 20, energy: 90 });
    delete p.inv.erzak;
    p.career.at = w.convo = null;
    s.open("svc:mutfak");
  });
  await page.waitForSelector("#panel");
  assert.match(await page.textContent("#panel"), /Erzak nereden\?[\s\S]*Çarşı Bakkalı[\s\S]*₺/);
  await look("an empty cupboard", "dolap");
  await ctx.close();
  return { looked, problems, errors: errs };
}
