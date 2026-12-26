/**
 * Çete Savaşları: the telephone and the watch in a real browser.
 *
 * It opens from the bar at every size, every app fits its screen, what is pressed goes through the rules of the
 * game (money leaves the pocket and lands where it should, once), what it did is said on it, and it is put away
 * by its cross, by Escape and by the bar. Old links to the two rooms that moved into it still lead somewhere.
 * The watch beside the clock reads the same man the save knows, fits every screen and changes nothing.
 *
 *   npm run dev &  CETE_BASE=http://127.0.0.1:8080 node --experimental-strip-types \
 *     --import ./scripts/ts-alias.mjs scripts/cete-telefon-browser.mjs
 */
import assert from "node:assert/strict";
import { chromium } from "playwright";
import { hydratePlayer, makeRivals, MARKET_START, SAVE_VERSION, SELL_RATE, VEHICLES } from "../src/game/data.ts";
import { UYGULAMALAR } from "../src/components/game/telefon/uygulamalar.ts";
import { checkedUrl } from "./browser-guard.mjs";

const base = checkedUrl(process.env.CETE_BASE || "http://127.0.0.1:8080");
const browser = await chromium.launch({
  executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH || undefined,
  args: ["--no-sandbox"],
});
const DIL = { tr: 0, en: 1, pl: 2 };
const car = VEHICLES.find((v) => v.price > 0);
const save = (page) => page.evaluate(() => JSON.parse(localStorage.getItem("tariklab::cete:1")).state.player);

/** `luck` below 1 keeps the dice on the good side: a job that fails gives no receipt, and a check must not hang on that. */
async function open([width, height], lang, path = "", more = {}, luck = 1) {
  const phone = width < 768 || height < 500;
  const context = await browser.newContext({ viewport: { width, height }, isMobile: phone, hasTouch: phone, reducedMotion: "reduce" });
  const rivals = makeRivals();
  rivals[1].revengeTicks = 40;
  const fixture = {
    version: SAVE_VERSION,
    state: {
      version: SAVE_VERSION,
      player: hydratePlayer({
        name: "Telefon QA", neighborhood: "eyup", level: 10, cash: 400000, jobsDone: 5, stamina: 32, itibar: 60, tutorialStep: 4,
        contractId: "c101", contractGun: 1, crew: ["gozcu"], turf: { eyup: 50, tarlabasi: 0, kadikoy: 20, sultangazi: 0 },
        streakDay: new Date().toISOString().slice(0, 10), eventCooldown: 9999, ...more,
      }),
      rivals, logs: [], hiz: 1, market: MARKET_START, savedAt: Date.now(),
    },
  };
  await context.addInitScript(
    ([f, l]) => {
      if (sessionStorage.getItem("seed")) return;
      localStorage.setItem("cete-savaslari-save-v1", JSON.stringify(f));
      localStorage.setItem("cete-age-ok", "1");
      localStorage.setItem("cete-install-dismissed", "1");
      localStorage.setItem("tariklab.language", l);
      sessionStorage.setItem("seed", "1");
    },
    [fixture, lang],
  );
  if (luck < 1) await context.addInitScript((k) => { const dice = Math.random; Math.random = () => dice() * k; }, luck);
  const page = await context.newPage();
  page.setDefaultTimeout(15000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(`${base}/cete-savaslari${path}`, { waitUntil: "networkidle" });
  await page.locator(".cete-serit .cete-kart").first().waitFor();
  return { context, page, errors };
}
/** What does not fit: a page wider than its screen, words wider than their button, a button too small for a finger. */
const faults = (page) =>
  page.evaluate(() => {
    const tel = document.querySelector(".cete-tel");
    const ekran = tel.querySelector(".cete-tel-ekran");
    const t = tel.getBoundingClientRect();
    const bad = [];
    if (t.left < -1 || t.top < 0 || t.right > innerWidth + 1 || t.bottom > innerHeight + 1) bad.push(`outside: ${JSON.stringify(t)}`);
    if (ekran.scrollWidth > ekran.clientWidth + 1) bad.push(`wide by ${ekran.scrollWidth - ekran.clientWidth}`);
    if (document.documentElement.scrollWidth > innerWidth || document.documentElement.scrollHeight > innerHeight + 1) bad.push("the document scrolls");
    for (const b of tel.querySelectorAll("button")) {
      const k = b.getBoundingClientRect();
      if (!k.width) continue;
      const r = document.createRange();
      r.selectNodeContents(b);
      const w = r.getBoundingClientRect();
      if (w.width && (w.left < k.left - 1 || w.right > k.right + 1)) bad.push(`words leave "${b.textContent}"`);
      if (k.height < 40 || k.width < 40) bad.push(`small: "${b.textContent || b.ariaLabel}" ${Math.round(k.width)}x${Math.round(k.height)}`);
    }
    return bad;
  });

let screens = 0;
try {
  for (const [size, lang] of [[[390, 632], "tr"], [[320, 568], "pl"], [[320, 640], "en"], [[844, 390], "tr"], [[768, 1024], "pl"], [[1440, 900], "en"], [[1920, 1080], "tr"]]) {
    const { context, page, errors } = await open(size, lang);
    const tag = `${size.join("x")} ${lang}`;
    const key = page.locator(".cete-tel-dugme:visible");
    assert.match(await key.innerText(), lang === "en" ? /Phone/ : /Telefon/, tag);
    assert.equal(await page.locator(".cete-sekme:visible .cete-tel-sayi").innerText(), "2", `${tag}: a contract and an angry rival wait`);
    await key.click();
    const tel = page.locator(".cete-tel");
    await tel.locator("[data-uygulama]").first().waitFor();
    assert.equal(await tel.locator("[data-uygulama]").count(), UYGULAMALAR.length, tag);
    assert.deepEqual(await faults(page), [], `${tag}: home`);
    for (const app of UYGULAMALAR) {
      await tel.locator(`[data-uygulama="${app.id}"]`).click();
      await tel.locator(".cete-tel-bas h2", { hasText: app.ad[DIL[lang]] }).waitFor();
      await tel.locator(".cete-tel-ekran > *").first().waitFor();
      if (app.id === "harita") await tel.locator("canvas[data-hazir]").waitFor();
      const pages = tel.locator(".cete-tel-bolum button");
      for (let i = 0; i < Math.max(1, await pages.count()); i++) {
        if (i) await pages.nth(i).click();
        await page.waitForTimeout(120);
        assert.deepEqual(await faults(page), [], `${tag}: ${app.id} ${i}`);
        screens++;
      }
      if (app.id === "mesaj") assert.equal(await tel.locator(".cete-kart").count(), 2, `${tag}: both messages`);
      await tel.locator(".cete-tel-bas button").first().click();
    }
    assert.equal(await page.locator(".cete-tel-sayi").count(), 0, `${tag}: what was read is not counted again`);
    // Escape steps back, then puts it away and gives the keyboard back
    await tel.locator('[data-uygulama="banka"]').click();
    await page.keyboard.press("Escape");
    await tel.locator("[data-uygulama]").first().waitFor();
    await page.keyboard.press("Escape");
    await tel.waitFor({ state: "detached" });
    await page.waitForFunction(() => document.activeElement?.classList.contains("cete-tel-dugme"));
    await key.click();
    await tel.waitFor();
    await key.click();
    await tel.waitFor({ state: "detached" });
    assert.deepEqual(errors, [], tag);
    await context.close();
  }

  // the watch: calm on a rested man, an alarm on a hurt and hunted one, with the way to the clinic
  const pulse = {};
  for (const [size, lang, more] of [[[390, 632], "tr", {}], [[320, 568], "pl", { health: 25, isi: 70 }], [[844, 390], "en", {}], [[1440, 900], "tr", { health: 25, isi: 70 }]]) {
    const { context, page, errors } = await open(size, lang, "", more);
    const tag = `${size.join("x")} ${lang}: watch`;
    const watch = page.locator(".cete-kol");
    pulse[size[0]] = Number(await watch.locator("b").innerText());
    const was = await save(page);
    await watch.click();
    const face = page.locator(".cete-kol-sayfa");
    await face.waitFor();
    assert.equal(await face.locator(".cete-kol-olculer li").count(), 6, tag);
    const bad = await face.evaluate((e) => {
      const r = e.getBoundingClientRect();
      const cut = [...e.querySelectorAll("span, b, p, h2")].filter((x) => x.scrollWidth > x.clientWidth + 1 && getComputedStyle(x).display !== "inline").map((x) => x.textContent);
      return r.left < 0 || r.right > innerWidth || r.top < 0 || r.bottom > innerHeight ? ["outside", ...cut] : cut;
    });
    assert.deepEqual(bad, [], tag);
    for (const k of ["cash", "health", "energy", "jobsDone"]) assert.ok(k === "energy" ? (await save(page))[k] >= was[k] : typeof was[k] === "number", `${tag}: ${k}`);
    if (more.health) {
      await face.locator(".cete-kol-uyari button").click();
      await face.waitFor({ state: "detached" });
      await page.locator('.cete-kart[data-kart="klinik"]').waitFor();
    } else {
      await page.keyboard.press("Escape");
      await face.waitFor({ state: "detached" });
    }
    assert.deepEqual(errors, [], tag);
    await context.close();
  }
  assert.ok(pulse[390] < 90 && pulse[320] > 105 && pulse[1440] > 105, JSON.stringify(pulse));

  // e-Vatandaş: the papers say what the save says, one statement cools the police once, and a paper leads to its app
  {
    const { context, page, errors } = await open([390, 632], "tr", "?tel=vatandas", { isi: 40, cash: 1000 });
    const tel = page.locator(".cete-tel"), paper = (id) => tel.locator(`[data-belge="${id}"] b`).innerText();
    await tel.locator("[data-belge]").first().waitFor();
    assert.equal(await paper("tapu"), "tapu yok");
    assert.match(await paper("karakol"), /^Emniyet \d+\/100$/);
    assert.equal(await tel.locator("input, form").count(), 0, "nothing to sign in to");
    const a = await save(page);
    await tel.locator("[data-ifade]").click();
    const b = await save(page);
    assert.ok(b.isi <= a.isi - 5 && b.isi >= a.isi - 7, `${a.isi} -> ${b.isi}`);
    assert.equal(b.ifadeGun, b.gun);
    assert.ok(await tel.locator("[data-ifade]").isDisabled(), "once in three days");
    await tel.locator('[data-belge="tapu"]').click();
    await tel.locator(".cete-tel-bas h2", { hasText: "Emlak" }).waitFor();
    assert.deepEqual(errors, []);
    await context.close();
  }

  // the same rules as before: every press once, and the save knows it
  {
    const { context, page, errors } = await open([390, 632], "tr", "?tel=banka");
    const tel = page.locator(".cete-tel");
    const a = await save(page);
    await tel.locator(".cete-girdi").fill("5000");
    await tel.getByRole("button", { name: "Yatır", exact: true }).click();
    const b = await save(page);
    assert.equal(b.bank - a.bank, 5000);
    assert.equal(a.cash - b.cash, 5000);
    await tel.locator(".cete-tel-bildirim p", { hasText: "Kasaya 5.000 ₺ indi" }).waitFor();
    const go = async (id) => {
      await tel.locator(".cete-tel-bas button").first().click();
      await tel.locator(`[data-uygulama="${id}"]`).click();
    };
    await go("oto");
    const row = tel.locator(`[data-kart="${car.id}"]`);
    await row.getByRole("button", { name: "Al", exact: true }).click();
    const c = await save(page);
    assert.ok(c.inventory.includes(car.id));
    assert.equal(b.cash - c.cash, car.price);
    await row.getByRole("button", { name: /^Sat/ }).click();
    const s = await save(page);
    assert.ok(!s.inventory.includes(car.id));
    assert.equal(s.cash - c.cash, Math.round(car.price * SELL_RATE));
    await go("borsa");
    await tel.locator('[data-kart="usd"] button').first().click();
    assert.ok((await save(page)).cash < s.cash, "a dollar costs money");
    await go("bahis");
    const before = await save(page);
    await tel.locator('[data-kart="slot"] button').click();
    const after = await save(page);
    assert.notEqual(after.cash, before.cash, "the machine takes or gives");
    assert.ok(after.cash >= before.cash - 1000, "never more than the stake");
    await go("rehber");
    await tel.getByRole("button", { name: "Laf at", exact: true }).first().click();
    assert.ok((await save(page)).stamina < after.stamina);
    // the map leads to the district, a message to its job
    await go("harita");
    await tel.locator(".cete-tel-semtler button", { hasText: "Kadıköy" }).click();
    await tel.waitFor({ state: "detached" });
    await page.waitForFunction(() => document.querySelector(".cete-kart[data-odak]")?.dataset.kart === "kadikoy");
    // and again from the street itself, where the card is only a swipe away
    await page.locator(".cete-tel-dugme:visible").click();
    await tel.locator('[data-uygulama="harita"]').click();
    await tel.locator(".cete-tel-semtler button", { hasText: "Tarlabaşı" }).click();
    await tel.waitFor({ state: "detached" });
    await page.waitForFunction(() => document.querySelector(".cete-kart[data-odak]")?.dataset.kart === "tarlabasi");
    await page.locator(".cete-tel-dugme:visible").click();
    await tel.locator('[data-uygulama="mesaj"]').click();
    await tel.locator('[data-kart="mesaj-sozlesme"] button').click();
    await page.waitForFunction(() => document.querySelector(".cete-kart[data-odak]")?.dataset.kart === "j101");
    assert.deepEqual(errors, []);
    await context.close();
  }

  // the receipt of a job never lies on the telephone, whichever of the two comes first (less motion keeps it open)
  for (const size of [[390, 632], [844, 390], [1440, 900]]) {
    const { context, page, errors } = await open(size, "tr", "?sekme=icraat", { energy: 60 }, 0.5);
    const tel = page.locator(".cete-tel");
    const job = page.locator('.cete-kart[data-kart="j101"] .cete-dugme.is-boya');
    await job.click();
    await page.locator("[data-outcome-moment]").waitFor();
    await page.locator(".cete-tel-dugme:visible").click();
    await tel.waitFor();
    assert.equal(await page.locator("[data-outcome-moment]").count(), 0, `${size}: the telephone puts the receipt away`);
    await tel.locator('[data-uygulama="rehber"]').click();
    await tel.locator(".cete-tel-bas h2", { hasText: "Rehber" }).waitFor();
    assert.deepEqual(errors, []);
    await context.close();
  }

  {
    const { context, page, errors } = await open([1440, 900], "tr", "?sekme=icraat&tel=ana", { energy: 60 }, 0.5);
    await page.locator('.cete-kart[data-kart="j101"] .cete-dugme.is-boya').click();
    const a = await page.locator("[data-outcome-moment]").boundingBox();
    const b = await page.locator(".cete-tel").boundingBox();
    assert.ok(a.x + a.width <= b.x, "a job done with the telephone in the hand: the receipt lies beside it");
    assert.deepEqual(errors, []);
    await context.close();
  }

  // a rich man with a long name and everything bought: nothing leaves its place
  for (const [size, lang] of [[[320, 568], "pl"], [[390, 632], "en"], [[1440, 900], "tr"]]) {
    const { context, page, errors } = await open(size, lang, "?tel=ana", {
      name: "Abdurrahman Süleymanoğlu", level: 40, cash: 98765432109, bank: 98765432109, rusvet: 1234567890, itibar: 999, stamina: 5, health: 21, isi: 88, buzz: 10, high: 10,
      altin: 987654, usd: 98765432, usdt: 98765432, inventory: VEHICLES.map((v) => v.id), kose: 3, girlfriend: "p2", relations: { p1: 100, p2: 100 },
    });
    const tel = page.locator(".cete-tel");
    for (const app of UYGULAMALAR) {
      await tel.locator(`[data-uygulama="${app.id}"]`).click();
      await tel.locator(".cete-tel-ekran > *").first().waitFor();
      const pages = tel.locator(".cete-tel-bolum button");
      for (let i = 0; i < Math.max(1, await pages.count()); i++) {
        if (i) await pages.nth(i).click();
        await page.waitForTimeout(120);
        assert.deepEqual(await faults(page), [], `rich ${size.join("x")} ${lang}: ${app.id} ${i}`);
      }
      await tel.locator(".cete-tel-bas button").first().click();
    }
    assert.deepEqual(errors, []);
    await context.close();
  }

  // links from before the telephone, and one that is none
  for (const [path, heading] of [["?sekme=emlak", "Banka"], ["?sekme=tezgah", "Tezgâh"], ["?sekme=hayat&tel=emlak", "Emlak"], ["?tel=yok", null]]) {
    const { context, page, errors } = await open([390, 632], "tr", path);
    if (heading) await page.locator(".cete-tel-bas h2", { hasText: heading }).waitFor();
    else assert.equal(await page.locator(".cete-tel").count(), 0);
    assert.deepEqual(errors, [], path);
    await context.close();
  }
  console.log(`CETE_TELEFON_PASS ${screens} pages of ${UYGULAMALAR.length} apps at 7 sizes, watch at 4`);
} finally {
  await browser.close();
}
