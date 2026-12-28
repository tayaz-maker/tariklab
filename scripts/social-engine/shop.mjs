// A shop of one's own, used the way a hand uses it: run by bot.mjs and tour.mjs. The empty rooms are looked up on the
// telephone and one is walked to and taken; the shutters go up the next morning and somebody buys something; every leaf of
// the book is measured at every size and every button on it pressed; a shelf is moved with a finger; everything that can
// come up behind the counter is laid out on the smallest screens; all eight trades are stood in once; a week goes by.
import assert from "node:assert/strict";
import { join } from "node:path";
import { COUNTER } from "../../src/games/social-engine/world/work/counter.ts";
import { SHOPS } from "../../src/games/social-engine/world/work/shops.ts";
import { SIZES, audit } from "./phone.mjs";
import { life } from "./road.mjs";
import { misread } from "./worst.mjs";

const SMALL = [[320, 568], [667, 375]];
const DOOR = { selvi: [107.5, 9.75], cinar: [114.5, 9.75], kosk: [38.5, 22.75] };

export async function shopChecks(browser, base, out) {
  const report = {},
    ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true }),
    { page, errs, se } = await life(ctx, base, true),
    problems = [];
  let looked = 0;
  const look = async (label, picture = "", sizes = SIZES) => {
      await page.waitForTimeout(sizes === SMALL ? 40 : 240);
      for (const [width, height] of sizes) {
        await page.setViewportSize({ width, height });
        await page.waitForTimeout(sizes === SMALL ? 30 : 60);
        looked++;
        for (const b of [...(await se(audit)), ...(await se(misread))]) problems.push(`${label} at ${width}×${height}: ${b}`);
      }
      await page.setViewportSize({ width: 390, height: 844 });
      if (picture) await page.screenshot({ path: join(out, `shop-${picture}.png`) });
    },
    alone = async () => {
      for (let i = 0; i < 8 && (await page.locator("#talk").isVisible()); i++) {
        await page.locator("#talk-opts button").last().tap({ timeout: 2000 }).catch(() => {});
        await page.waitForTimeout(150);
      }
    },
    shut = async () => {
      for (let i = 0; i < 4 && (await page.locator("#panel").isVisible()); i++) {
        await page.keyboard.press("Escape");
        await page.waitForTimeout(80);
      }
    },
    until = (to, [x, y]) => se(([to, x, y]) => {
      const w = window.__se.world(),
        p = w.player;
      window.__sus(); // a shop has questions enough of its own
      for (let i = 0; i < 400 && window.__se.minute() < to; i++) {
        w.convo = null;
        w.fight = null;
        p.law.charges = [];
        p.career.at = null;
        if (p.held && p.held !== "dukkan") p.held = null;
        const left = to - window.__se.minute();
        window.__se.skipTo((window.__se.minute() + Math.min(600, left)) % 1440);
      }
      w.convo = null;
      w.fight = null;
      if (w.spots["w.dk"] === "player") delete w.spots["w.dk"];
      Object.assign(p, { held: null, seat: null, sleepUntil: 0, hunger: 5, energy: 100, x, y });
      p.done.restDay = Math.floor(window.__se.minute() / 1440);
    }, [to, x, y]),
    shop = () => se(() => structuredClone(window.__se.world().player.shop)),
    held = () => se(() => window.__se.world().player.held),
    day = () => se(() => Math.floor(window.__se.minute() / 1440)),
    leaf = async (id) => {
      await alone();
      await se(() => window.__se.phone("dukkan"));
      await page.locator(`#panel [data-ph="yaprak:${id}"]`).tap();
      await page.waitForTimeout(60);
    },
    press = async (code, says) => {
      await page.locator(`#panel [data-ph="${code}"]`).first().tap();
      await page.waitForTimeout(60);
      const said = (await page.locator("#panel .ph-said").count()) ? await page.textContent("#panel .ph-said") : "";
      if (says) assert.match(said, says, `${code} says "${said}"`);
      return said;
    },
    /** Up to a door, and through it. */
    enter = async (says, inside, label) => {
      for (let i = 0; i < 60; i++) {
        await alone();
        // (somebody's birthday may come between: it is answered, as whoever plays would, and the door is still there)
        for (let k = 0; k < 3 && await page.locator("#panel .an").isVisible(); k++) {
          await page.locator("#panel .an button").last().tap({ timeout: 1000 }).catch(() => {});
          await page.waitForTimeout(120);
        }
        if (await inside()) return;
        if (says.test((await page.textContent("#prompt")) ?? "")) await page.tap("#prompt", { timeout: 1000 }).catch(() => {});
        await page.waitForTimeout(150);
      }
      await page.screenshot({ path: join(out, "shop-stuck.png") });
      assert.fail(`${label}: ${await page.textContent("#prompt")} ${await se(() => JSON.stringify([window.__se.minute() % 1440, window.__se.world().player.x, window.__se.world().player.y, window.__se.world().player.held]))}`);
    },
    /** A trade is taken in a room, from its own page. */
    take = async (kind, room) => {
      await se((room) => window.__se.open(`svc:yer:${room}`), room);
      await page.locator(`#panel [data-svc="ac:${kind}"]`).tap();
      await page.waitForTimeout(80);
      assert.equal((await shop())?.kind, kind, `${kind} is taken: ${await page.textContent("#panel")}`.slice(0, 300));
    };

  // ---- three empty rooms, looked up on the telephone; one is walked to and looked at ----
  await until((await day()) * 1440 + 1440 + 11 * 60, [100.5, 10.6]);
  await se(() => {
    const p = window.__se.world().player;
    p.fin.bank = 20000;
    p.done.zaman = 1;
    p.rpg.attr.zihin = 7;
  });
  await alone();
  await se(() => window.__se.phone("dukkan"));
  await look("the empty rooms", "bos");
  await page.locator('#panel [data-ph^="yol:107"]').tap();
  await enter(/Bak/, async () => (await page.locator('#panel [data-svc^="ac:"]').count()) > 0, "the empty room is not looked at");
  await look("a room to let", "yer");
  assert.equal(await page.locator('#panel [data-svc^="ac:"]').count(), SHOPS.length, "every trade is on the page");
  await page.locator('#panel [data-svc="ac:bakkal"]').tap();
  await page.waitForTimeout(150);
  let s = await shop();
  assert.equal(s?.kind, "bakkal");
  await look("taken", "tutuldu");
  await shut();
  await se(() => window.__se.phone("ajanda"));
  assert.match(await page.textContent("#panel"), /Dükkân açılıyor/, "it stands in the agenda");
  await shut();

  // ---- the shutters go up, and somebody comes ----
  await until(s.ready + 65, DOOR.selvi);
  await page.waitForTimeout(500);
  await page.screenshot({ path: join(out, "shop-kapi.png") });
  await enter(/Dükkânı aç/, async () => (await held()) === "dukkan", "the shutters do not go up");
  await page.waitForTimeout(400);
  assert.ok(await page.locator("#counter").isVisible(), "the strip at the counter is there");
  await look("behind the counter", "tezgah");
  const speed = await page.textContent("#counter-speed");
  await page.tap("#counter-speed");
  await page.waitForTimeout(80);
  assert.notEqual(await page.textContent("#counter-speed"), speed, "the day can be hurried");
  // somebody may have a question before anybody buys: the day waits until it is answered
  for (let i = 0; i < 240 && (await shop()).today.n < 3 && (await held()) === "dukkan"; i++) {
    for (const q of ['#panel [data-w^="yol:"]:not([disabled])', '#panel [data-w="kapat"]']) if (await page.locator(q).count()) await page.locator(q).last().tap({ timeout: 1500 }).catch(() => {});
    await page.waitForTimeout(100);
  }
  s = await shop();
  assert.ok(s.today.n >= 1 || s.log.some((d) => d.n), `somebody came: ${JSON.stringify(s.today)}`);
  report.first = `${s.today.n} customers`;
  await page.screenshot({ path: join(out, "shop-musteri.png") });
  if ((await held()) === "dukkan") {
    await page.locator('#counter [data-k="birak"]').tap();
    await page.waitForTimeout(200);
    assert.equal(await held(), null, "out from behind the counter");
  }

  // ---- the book: four leaves, everything on them ----
  await until(((await day()) + 1) * 1440 + 14 * 60, DOOR.selvi);
  await se(() => {
    const w = window.__se.world(),
      s = w.player.shop,
      d = Math.floor(window.__se.minute() / 1440);
    // two busy weeks behind it, a debt, a full book: the page at its fullest
    s.log = Array.from({ length: 13 }, (_, i) => ({ d: d - 13 + i, sales: 120 + ((i * 137) % 480), cost: 80, n: 14 + (i % 9), lost: i % 4, sold: { ekmek: 30, sut: 9 }, miss: { sebze: 5, gazoz: 3, ekmek: 2 } }));
    Object.assign(s, { name: "Müzeyyen'in Yeri", till: 1284.35, owe: 312.5, tab: 846.2, tabDue: window.__se.minute() + 1440 * 9, onTab: true, ad: 72 });
    s.f.gecenAy = -1204.75;
    for (const id of ["muzeyyen", "hatice", "elif"]) s.book[id] = { sum: 34.25, since: 1 };
    for (const n of w.npcs) n.rel.player = 45;
  });
  await leaf("bugun");
  await look("the book: today", "bugun");
  await press("dukkan:al", /Kasadan/);
  await press("dukkan:koy", /Kasaya/);
  await leaf("raf");
  await look("the book: shelves", "raf");
  const was = (await shop()).price.sut ?? 2;
  await press("fiyat:sut:+", /Süt/);
  assert.equal((await shop()).price.sut, was + 1, "a price is a press away");
  await press("tencere:ekmek:+", /Ekmek/);
  await press("dukkan:oto");
  await press("dukkan:borcode", /kapandı/);
  await leaf("ekip");
  await look("the book: hands", "ekip");
  await press("iseal:elif:1", /Yarın/);
  await press("iseal:cansu:0", /Yarın/);
  await look("the book: two of them", "ekip2");
  await press("izingun:elif");
  await press("zam:cansu", /ayda/);
  await press("cikar:cansu", /Emin misin/);
  assert.equal((await shop()).hands.length, 2, "one press sends nobody away");
  await press("cikar:cansu:evet");
  assert.equal((await shop()).hands.length, 1, "two do");
  await leaf("yer");
  await look("the book: the room", "yer2");
  await page.fill("#dk-ad", "Çınarın Köşesi");
  await press("ad", /Çınarın Köşesi/);
  assert.equal((await shop()).name, "Çınarın Köşesi");
  await press("acilis:-", /Kapıdaki/);
  await press("gun:6", /açıksın/);
  await press("veresiye:2", /Herkese/);
  await press("duyur:grup");
  const shelves = (await shop()).fix.filter((q) => q.k === "raf").length;
  await press("demirbas:raf", /Raf geldi/);
  assert.equal((await shop()).fix.filter((q) => q.k === "raf").length, shelves + 1, "a shelf is delivered and stands");
  await shut();

  // ---- a shelf is taken in the hand and put somewhere else ----
  await se(() => Object.assign(window.__se.world().player, { x: 107.5, y: 7.5 }));
  await page.waitForTimeout(900);
  assert.match((await page.textContent("#arrange")) ?? "", /Dükkânı düzenle/);
  await page.tap("#arrange");
  await page.waitForTimeout(700);
  s = await shop();
  const raf = s.fix.filter((q) => q.k === "raf").at(-1),
    [tx, ty] = await se(([x, y]) => window.__se.toScreen(x + 0.5, y + 0.5), [raf.x, raf.y]);
  await page.touchscreen.tap(tx, ty);
  await page.waitForTimeout(250);
  await look("arranging the shop", "duzen", [[390, 844], [320, 568], [844, 390]]);
  let moved = false;
  for (let y = 3; y < 9 && !moved; y++)
    for (let x = 106; x < 111 && !moved; x++) {
      const [px, py] = await se(([x, y]) => window.__se.toScreen(x + 0.5, y + 0.5), [x, y]);
      if (Math.abs(x - raf.x) + Math.abs(y - raf.y) < 1) continue;
      await page.touchscreen.tap(px, py);
      await page.waitForTimeout(60);
      const now = (await shop()).fix.find((q) => q.id === raf.id);
      moved = !!now && (now.x !== raf.x || now.y !== raf.y);
    }
  assert.ok(moved, "a shelf goes where the finger puts it");
  await page.locator('#decor [data-d="bitti"]').tap();
  await page.waitForTimeout(200);

  // ---- everything that comes up behind the counter, on the smallest screens ----
  let moments = 0;
  for (const q of COUNTER) {
    await se(([id, who]) => {
      const w = window.__se.world();
      w.player.career.at = { k: "dukkan", id: who === "komsu" ? "muzeyyen" : who === "rakip" ? "hatice" : who === "el" ? "elif" : "", what: id, m: window.__se.minute() };
      window.__se.open("mesai");
    }, [q.id, q.who]);
    assert.ok(await page.locator("#panel .an").count(), q.id);
    moments++;
    await look(`behind the counter: ${q.id}`, q.id === "fare" ? "an" : "", SMALL);
  }
  await page.locator("#panel .an [data-w]").first().tap();
  await page.waitForTimeout(200);
  if (await page.locator('#panel [data-w="kapat"]').count()) await page.locator('#panel [data-w="kapat"]').tap();
  await se(() => (window.__se.world().player.career.at = null));
  await shut();
  report.moments = moments;

  // ---- a week goes by without a hand on it: the story of the days tells of the shop ----
  await until(((await day()) + 1) * 1440 + 6 * 60, [103.5, 10.6]);
  await se(() => {
    const p = window.__se.world().player;
    p.routine.quiet = ["selam", "mesaj", "para", "saglik", "is"];
    p.routine.invite = "git";
    p.rent.owed = 0;
  });
  await se(() => window.__se.open("zaman", "duzen"));
  await look("the days of a shopkeeper", "duzen2");
  await se(() => window.__se.open("zaman", "gec"));
  await page.locator('#panel [data-t="gec:hafta"]').tap();
  for (let i = 0; i < 700 && !(await page.locator("#panel > .gecis.bitti").count()); i++) {
    if (await page.locator("#panel > .gecis.dur").count()) {
      await page.waitForTimeout(320);
      const b = (await page.locator('#panel [data-t^="is:"]').count()) ? page.locator('#panel [data-t^="is:"]').first() : page.locator('#panel [data-t="surdur"]').first();
      if (await b.count()) await b.tap({ timeout: 2000 }).catch(() => {});
    }
    await page.waitForTimeout(60);
  }
  assert.match(await page.textContent("#panel"), /Çınarın Köşesi/, "the story tells of the shop");
  await look("a week of the shop", "hafta");
  report.week = (await shop()).log.length;
  await shut();

  // ---- given up, and every other trade stood in once ----
  await leaf("yer");
  await press("dukkan:devret", /Geri dönüşü yok/);
  assert.ok(await shop(), "one press gives nothing away");
  await press("dukkan:devret:evet", /Devrettin/);
  assert.equal(await shop(), null);
  await shut();
  const rooms = ["kosk", "cinar", "selvi"];
  for (const [i, t] of SHOPS.filter((q) => q.id !== "bakkal").entries()) {
    const room = rooms[i % 3];
    await until(((await day()) + 1) * 1440 + 12 * 60, DOOR[room]);
    await se(() => (window.__se.world().player.fin.bank = 20000));
    await take(t.id, room);
    await shut();
    // each has its own hours: twenty minutes after its shutters were due to go up, on the first day it is open
    const q = await shop();
    let d = Math.floor(q.ready / 1440);
    while (!(q.days & (1 << ((d + 1) % 7)))) d++;
    await until(d * 1440 + q.open[0] + 20, DOOR[room]);
    await enter(/Dükkânı aç|Tezgâha geç/, async () => (await held()) === "dukkan", `${t.id} does not open`);
    await page.waitForTimeout(1100);
    await page.screenshot({ path: join(out, `shop-${t.id}.png`) });
    if ((await held()) === "dukkan") await page.locator('#counter [data-k="birak"]').tap();
    await page.waitForTimeout(80);
    await leaf("raf");
    await look(`the shelves of ${t.id}`, "", SMALL);
    await leaf("yer");
    await look(`the room of ${t.id}`, "", SMALL);
    await press("dukkan:devret");
    await press("dukkan:devret:evet", /Devrettin/);
    await shut();
  }
  report.trades = SHOPS.length;

  Object.assign(report, { looked, problems: [...new Set(problems)], errors: errs });
  assert.deepEqual(report.problems, []);
  assert.deepEqual(errs, []);
  await ctx.close();
  return report;
}
