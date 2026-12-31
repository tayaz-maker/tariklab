// The telephone and the road, used the way a hand uses them: run by bot.mjs. Every page of the telephone is measured at
// every size of phone; a message is answered from the banner it arrives in; a job is taken and shows up as the next
// thing to do; a scooter is hired, mounted, a helmet is asked after, it is driven by a tap and by the keys, sounded and left at the kerb.
import assert from "node:assert/strict";
import { join } from "node:path";
import { SIZES, audit, turned } from "./phone.mjs";

const PAGES = ["home", "mesaj", "rehber", "is", "banka", "arac", "grup", "esya", "ajanda", "okul", "dukkan"];

/** Given to every page as `__sus()`: nobody and nothing in this life asks anything of its own accord any more, so that a scene stays the
 *  scene that was set, however slow the machine and however long the street is left to walk. Whatever can ask has its line here; a check
 *  that is about one of them sets that one again afterwards. */
const hush = () => {
  /** What the street, and somebody at the door because of it, would have wanted; what one wants of life, which is asked in the second week; and
   *  whatever a day of the calendar, a promise or a neighbour out of a book brings along. Every life begins so (life() below): a check that is
   *  about something else is never met by them, and one that is about them sets them again. */
  window.__sokak = () => {
    const p = window.__se.world().player;
    p.sok ??= { next: 0, son: {}, dost: [], f: {} };
    p.sok.next = 1e9;
    p.sok.dost = [];
    p.heves ??= { amac: null, bitti: [], l: [], kork: {}, n: 0, huy: [], hak: 0, next: 0, f: {} };
    p.heves.next = 1e12;
    p.heves.f.sor = 1e9;
    // the days that come once, and an evening without light, come to somebody else (sim/time/donem.ts)
    p.donem ??= { gor: {}, canta: [], dask: 0, asi: 0, asiM: 0, cov: null, f: {} };
    p.donem.f.sus = 1;
    // nobody comes with a form, an aunt or a hip (sim/family/vefa.ts)
    p.vefa ??= { sira: [], kefil: null, kefilim: null, senet: [], cay: null, bakim: null, yuva: null, kagit: null, f: {} };
    p.vefa.f.sus = 1;
    // no magazine answers, no series is filmed, no fine is on its way (sim/play/zanaat.ts)
    p.zanaat ??= { yaz: [], oyku: [], sis: null, orulen: [], kare: {}, kus: {}, kavanoz: [], mat: 0, set: null, sira: [], f: {} };
    p.zanaat.f.sus = 1;
    // the twelve are about, and want nothing (sim/people/edebiyat.ts)
    p.edeb ??= { from: Math.floor(window.__se.minute() / 1440), k: {}, g: {}, haber: [], gece: 0, dinledi: -9, tekrar: -9, f: {} };
    p.edeb.f.sus = 1;
  };
  window.__sus = () => {
    window.__sokak();
    const p = window.__se.world().player;
    p.phone.plan = p.career.next = p.family.next = 1e12;
    if (p.care) p.care.next = 1e12; // at seven in the evening a body may have something of its own to say
    // and none of what may end a life shows itself: a life from before anybody counted is given the record it would get
    p.omur ??= { a: { s: 0, i: 0, u: 0, y: 0, m: 0, h: 0.5, c: 0, d: 0 }, kilo: 24, acik: [], f: {}, ihmal: [] };
    p.omur.acik = [];
    p.omur.f.koru = 1e9;
    if (p.nizam) p.nizam.adam.next = p.nizam.rica.next = 1e12;
    if (p.un) p.un.next = 1e12;
    if (p.mah) p.mah.next = 1e12;
    // the first offer of all: a life that has none of these habits is given the empty page it would get, with the offers far away
    p.huy ??= { k: {}, istek: 0, kim: "", next: 0, son: -1, had: {}, cevap: [], gece: 0, en: 0, rozet: [], iz: {}, suphe: {}, bilen: {}, yalan: {}, bu: { gun: -1, is: 0, adim: 0, yer: {} }, komsu: {}, f: {} };
    p.huy.f.ilk = 1e9;
  };
};

/** A life past its first morning, in a page of its own. */
export async function life(ctx, base, touch, byItself = false) {
  const page = turned(await ctx.newPage()),
    errs = [];
  await page.addInitScript(hush);
  page.on("pageerror", (e) => errs.push(String(e.message)));
  page.on("console", (m) => m.type() === "error" && !/favicon|404/.test(m.text()) && errs.push(m.text()));
  // a life of its own every time; with SE_SEED=<number> one that has been lived before (bot.mjs writes down whose it was)
  await page.goto(`${base}?qa=1${process.env.SE_SEED ? `&seed=${process.env.SE_SEED}` : ""}`);
  await page.waitForFunction(() => window.__se);
  const hit = (q) => (touch ? page.tap(q) : page.click(q));
  await hit("#new");
  await page.fill("#name", "Yolcu");
  await hit("#quick");
  await page.waitForFunction(() => window.__se.world());
  // past the first morning, into a working day with a few friends
  await page.evaluate(() => {
    const w = window.__se.world(),
      p = w.player;
    p.opening.at = "";
    w.convo = null;
    window.__se.skipTo(660);
    w.convo = null;
    p.hunger = 10;
    p.energy = 95;
    p.done.adim = 1;
    p.x = 33.5;
    p.y = 22.5;
    p.money = 900;
    p.fin.bank = 12345678.9;
    for (const [id, r] of [["cemil", 70], ["nuri", 40], ["cansu", 20], ["muzeyyen", 12]]) {
      w.npcs.find((n) => n.id === id).rel.player = r;
      if (!p.phone.who.includes(id)) p.phone.who.push(id);
    }
    window.__sokak();
  });
  // Whoever rings, breaks in or asks something of their own accord came between a check and the button it was about to press, on slow machines and with
  // some seeds only (1057239795: a masked thief over the notebook, 1062757710: a word at work over a library's door). What a check is about, it brings.
  if (!byItself) await page.evaluate(() => window.__se.sakin(true));
  await page.waitForTimeout(400);
  return { page, errs, hit, se: (fn, arg) => page.evaluate(fn, arg) };
}
/** The first time on two wheels somebody asks after a helmet (sim/body/fate.ts); it is gone back for, with a finger or with a key, and never asked again. */
async function helmet(page, touch) {
  await page.waitForFunction(() => window.__se.world().player.career.at?.id === "kask" && !document.querySelector("#panel").hidden, null, { timeout: 9000 });
  assert.match(await page.textContent("#panel"), /Kask evde/);
  await page.waitForTimeout(200);
  if (touch) await page.locator("#panel .an-yol [data-w='yol:0']").tap();
  else await page.keyboard.press("Digit1");
  await page.waitForSelector("#panel [data-w='kapat']", { timeout: 5000 });
  assert.match(await page.textContent("#panel"), /Döndün, aldın/);
  if (touch) await page.locator("#panel [data-w='kapat']").tap();
  else await page.keyboard.press("Enter");
  await page.waitForFunction(() => document.querySelector("#panel").hidden, null, { timeout: 5000 });
  assert.equal(await page.evaluate(() => window.__se.world().player.omur.f.kask), 1, "and it is on now");
}
const message = (from, text, more = {}) => {
  const w = window.__se.world(),
    ph = w.player.phone;
  ph.msgs.push({ id: ph.next++, from, m: window.__se.minute(), text, kind: "bilgi", ...more });
};

export async function roadChecks(browser, base, out) {
  const report = {};
  // ---- a phone in the hand ----
  {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true }),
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
        // nothing on the screen covers a thing a thumb is meant for
        for (const b of await se(() => {
          const ids = ["#prompt", "#horn", "#dash", "#stick .ring", ".keys", "#ping", "#goal", "#mini-open"].map((q) => [q, document.querySelector(q)]).filter(([, e]) => e && e.getClientRects().length && getComputedStyle(e).visibility !== "hidden");
          const bad = [];
          for (let i = 0; i < ids.length; i++)
            for (let j = i + 1; j < ids.length; j++) {
              const a = ids[i][1].getBoundingClientRect(),
                c = ids[j][1].getBoundingClientRect(),
                w = Math.min(a.right, c.right) - Math.max(a.left, c.left),
                h = Math.min(a.bottom, c.bottom) - Math.max(a.top, c.top);
              if (w > 4 && h > 4) bad.push(`${ids[i][0]} and ${ids[j][0]} overlap by ${Math.round(w)}×${Math.round(h)}`);
            }
          return document.querySelector("#panel").hidden ? bad : [];
        })) problems.push(`${label} at ${width}×${height}: ${b}`);
      }
      await page.setViewportSize({ width: 390, height: 844 });
    };
    // the telephone, full of everything it can hold
    await se(() => {
      const w = window.__se.world(),
        p = w.player,
        m = window.__se.minute(),
        ph = p.phone;
      p.cars.push({ id: 71, k: "motor", x: 36, y: 23, a: 0, v: 0, fuel: 0.4, cond: 55, col: 2, how: "own", tax: m + 9000, sale: { ask: 6400, since: m } }, { id: 72, k: "panelvan", x: 90, y: 11.5, a: 0, v: 0, fuel: 0, cond: 5, col: 4, how: "own", tax: 0 });
      ph.ious.push({ who: "cemil", v: 150, due: m + 4000 }, { who: "nuri", v: -80, due: m + 9000 });
      ph.meets.push({ who: "nuri", m: m + 120, place: "Karabatak Çay Ocağı", x: 11.5, y: 16.5, st: "soz" });
      ph.seen.cansu = m + 500;
      p.fin.loan = null;
      ph.offers.push({ id: 5001, kind: "kurye", from: "is", what: "3 teslimat · ciltli kitaplar", pay: 41.5, need: "teker", stops: [{ x: 17.5, y: 10.2, name: "Sahaf Pasajı" }, { x: 88.5, y: 9.5, name: "Lale Apartmanı" }, { x: 60.5, y: 9.5, name: "Rüzgâr Apartmanı" }], at: 0, mins: 70, due: 0, until: m + 100 }, { id: 5002, kind: "tasima", from: "is", what: "buzdolabı ve çamaşır makinesi · Poyraz Apartmanı → Selvi Apartmanı", pay: 60, need: "araba", stops: [{ x: 8, y: 9, name: "a" }, { x: 90, y: 9, name: "b" }], at: 0, mins: 150, due: 0, until: m + 100 });
    });
    await se(message.toString().replace(/^/, "window.__msg = "));
    await se(() => {
      window.__msg("cansu", "ya sence kedi sahibini mi seçer sahibi kediyi mi", { kind: "selam", ref: "genc:2", opts: [{ id: "0", label: "Kedi seçer" }, { id: "1", label: "Bu saatte bunu mu düşünüyorsun" }], until: 1e9 });
    });
    // it knocks at the top of the street, and one tap answers it
    await page.waitForSelector("#ping:not([hidden])", { timeout: 5000 });
    await look("a message arriving");
    await page.waitForSelector("#ping:not([hidden])", { timeout: 5000 });
    assert.equal(await page.textContent("#tel-badge"), "1");
    // a long word in a message is broken where the card ends, and not cut off by it: on the narrowest telephone too
    const before = page.viewportSize();
    for (const text of ["15:30'da çay bahçesindeyim. Yanımdaki tabureye çanta koydum", "Kardeşim karşılaşıyorsunuzdur, çerçeveleteceğim", "Bu numara kullanılmamaktadır."]) {
      await page.setViewportSize({ width: 320, height: 568 });
      const wide = await page.evaluate((text) => {
        const e = document.querySelector("#ping span"), was = e.innerHTML;
        e.lastChild.data = text;
        const r = [e.scrollWidth, e.clientWidth];
        e.innerHTML = was;
        return r;
      }, text);
      assert.ok(wide[0] <= wide[1] + 1, `“${text}” is ${wide[0]} wide in a card of ${wide[1]}`);
    }
    await page.setViewportSize(before);
    await page.tap("#ping");
    await page.waitForSelector(".phone .ph-act.reply");
    await look("telephone: a conversation");
    await page.screenshot({ path: join(out, "phone-message.png") });
    await page.locator(".ph-act.reply").first().tap();
    assert.equal(await page.textContent(".ph-bub.me p"), "Kedi seçer");
    assert.match(await page.locator(".ph-bub.them p").last().textContent(), /DOĞRU CEVAP/);
    await page.waitForSelector("#tel-badge", { state: "hidden", timeout: 2000 }); // read is read
    for (const app of PAGES) {
      await se((a) => window.__se.phone(a), app);
      await look(`telephone: ${app}`);
    }
    await se(() => window.__se.phone("home"));
    await page.waitForTimeout(300);
    await page.screenshot({ path: join(out, "phone-home.png") });
    await se(() => window.__se.phone("kisi", "nuri"));
    await look("telephone: a contact");
    for (let k = 0; k < 40 && !(await page.locator("#ph-face").count()); k++) {
      await page.locator('[data-ph="ara:nuri"]').tap();
      await page.waitForTimeout(90);
    }
    assert.equal(await page.locator("#ph-face").count(), 1, "he picks up in the end");
    await page.waitForTimeout(500);
    await look("telephone: a call");
    await page.screenshot({ path: join(out, "phone-call.png") });
    await page.locator(".ph-choice button").first().tap();
    assert.match(await page.textContent(".ph-says"), /\S/);
    await page.locator(".ph-choice .hang").tap();
    // a job taken here is the next thing to do out there
    await se(() => window.__se.phone("is"));
    await page.tap('[data-ph="al:5001"]');
    await page.waitForTimeout(800); // the card outside slides in with the new task
    await look("telephone: a job in hand");
    await page.tap('.ph-nav [data-ph="kapa"]');
    assert.equal(await page.locator("#panel").isHidden(), true);
    await page.waitForTimeout(400);
    assert.match(await page.textContent("#goal"), /Paketi al: Sahaf Pasajı/);
    assert.deepEqual(problems, [], `the telephone fits every phone (${looked} looks)`);

    // ---- a scooter hired over the counter, and away on it ----
    await se(() => {
      const p = window.__se.world().player;
      p.cars = [];
      p.phone.gig = null;
      p.phone.offers = [];
      const s = window.__se.world();
      s.weather = { kind: "clear", from: 0, to: 0 };
      p.x = 34.9;
      p.y = 25.3;
    });
    await page.waitForFunction(() => window.__se.target()?.id === "kiralik", null, { timeout: 5000 });
    await page.tap("#prompt");
    await page.tap('[data-svc="kirala:scooter"]');
    await page.locator('.svc [data-a="close"], #panel .x').first().tap();
    const mine = await se(() => {
      const w = window.__se.world(),
        c = w.player.cars[0];
      w.npcs.forEach((n) => (n.hidden = "away"));
      Object.assign(c, { x: 31.5, y: 20.5, a: 0 });
      w.player.x = 30.4;
      w.player.y = 20.5;
      return { how: c.how, money: w.player.money };
    });
    assert.deepEqual(mine, { how: "rent", money: 860 });
    await page.waitForFunction(() => window.__se.target()?.kind === "wheels");
    await page.waitForTimeout(200);
    await page.tap("#prompt");
    await page.waitForFunction(() => window.__se.world().player.on !== null);
    await helmet(page, true);
    await look("in the saddle");
    assert.deepEqual(problems, [], "the dash, the horn and the stick keep out of each other's way");
    await page.waitForTimeout(600); // the window has just been six sizes: let the camera come to rest before aiming at the ground
    const to = await se(() => window.__se.toScreen(35.5, 18.5));
    await page.touchscreen.tap(to[0], to[1]);
    await page.waitForTimeout(700);
    assert.ok(Number(await page.textContent("#dash-v")) > 8, "a tap on the square drives there");
    await page.screenshot({ path: join(out, "phone-ride.png") });
    await page.waitForFunction(() => {
      const p = window.__se.world().player;
      return Math.hypot(p.x - 35.5, p.y - 18.5) < 2 && p.cars[0].v < 0.4;
    }, null, { timeout: 8000 });
    await page.tap("#horn");
    assert.ok(await se(() => window.__se.world().player.phone.f.horn > 0), "and it has a horn");
    await page.waitForFunction(() => window.__se.target()?.kind === "off");
    await page.waitForTimeout(200);
    await page.tap("#prompt");
    await page.waitForFunction(() => window.__se.world().player.on === null);
    await page.waitForSelector("#dash", { state: "hidden", timeout: 2000 });
    assert.deepEqual([...errs, ...(await se(() => window.__se.errors()))], [], "no errors on the road");
    report.looks = looked;
    await ctx.close();
  }
  // ---- a keyboard ----
  {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 810 } }),
      { page, errs, se } = await life(ctx, base, false);
    await page.keyboard.press("KeyT");
    await page.waitForSelector(".phone");
    await page.waitForTimeout(300);
    await page.screenshot({ path: join(out, "desk-phone.png") });
    await page.keyboard.press("KeyT");
    await page.waitForSelector(".phone", { state: "detached" });
    assert.equal(await page.locator("#panel").isHidden(), true, `T opens it and T puts it away (${(await page.textContent("#panel")).slice(0, 80)})`);
    await se(() => {
      const w = window.__se.world(),
        p = w.player;
      window.__se.skipTo(1290);
      w.convo = null;
      w.npcs.forEach((n) => (n.hidden = "away"));
      window.__se.rain(true);
      p.licence = { st: 3, at: 0 };
      p.cars.push({ id: 9, k: "motor", x: 27, y: 12.4, a: 0, v: 0, fuel: 0.9, cond: 90, col: 0, how: "own", tax: 1e9 });
      p.x = 26;
      p.y = 12.4;
      p.hunger = 10;
      p.energy = 95;
    });
    await page.waitForFunction(() => window.__se.target()?.kind === "wheels");
    await page.keyboard.press("KeyE");
    await page.waitForFunction(() => window.__se.world().player.on === 9);
    await helmet(page, false);
    await page.keyboard.down("KeyD");
    await page.waitForFunction(() => window.__se.world().player.x > 32, null, { timeout: 8000 });
    const far = await se(() => window.__se.world().player.x);
    await page.screenshot({ path: join(out, "desk-ride.png") });
    await page.keyboard.up("KeyD");
    await page.keyboard.press("Space");
    assert.ok(await se(() => window.__se.world().player.phone.f.horn > 0));
    await page.waitForFunction(() => window.__se.world().player.cars[0].v === 0, null, { timeout: 8000 });
    await page.keyboard.press("KeyE");
    await page.waitForFunction(() => window.__se.world().player.on === null);
    assert.deepEqual([...errs, ...(await se(() => window.__se.errors()))], []);
    report.rode = Number((far - 27).toFixed(1));
    await ctx.close();
  }
  return report;
}
