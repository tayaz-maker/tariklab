// The manager's phone in a real browser: every app on every size and in every language, nothing cut off, nothing too
// small for a thumb, and what is done on it is still done after a reload.
// Run: node scripts/apartman-telefon-browser.mjs (CHROMIUM=<path> for another browser)
import assert from "node:assert/strict";
import { chromium } from "playwright";
import { createStaticGameServer } from "./static-game-server.mjs";
import * as motor from "../public/games/apartman/motor.js";

const server = createStaticGameServer("public");
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const base = `http://127.0.0.1:${server.address().port}/games/apartman/index.html`;
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined });
const s = motor.kur(motor.create("apartman"), { tohum: 7, bina: "Daramcık", blok: 2 });
s.site = { ...s.site, blocks: 2, units: 32 };
s.apt.tel.cuzdan = 3000;

async function open({ w, h, lang = "tr" }) {
  const touch = w < 900;
  const context = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.addInitScript(([save, l]) => {
    if (sessionStorage.getItem("ekildi")) return;
    sessionStorage.setItem("ekildi", "1");
    localStorage.setItem("tariklab.nextwave.apartman.slot1", save);
    localStorage.setItem("tariklab.apartman.map", '{"mode":"plan"}');
    localStorage.setItem("tariklab.language", l);
  }, [JSON.stringify(s), lang]);
  await page.goto(base);
  await page.click("#menu-continue");
  await page.click(".sekmeler [data-pane=phone]");
  await page.waitForSelector('.telefon[data-uygulama="ev"]');
  return { context, page, errors };
}
const cuzdan = (page) => page.evaluate(() => JSON.parse(localStorage.getItem("tariklab.nextwave.apartman.slot1")).apt.tel.cuzdan);
/** Text wider than its box, buttons under 40 px, or anything sticking out of the phone's sides. */
const kusur = (page) => page.evaluate(() => {
  const tel = document.querySelector(".telefon").getBoundingClientRect();
  const bad = [];
  if (document.documentElement.scrollWidth > innerWidth) bad.push("the page scrolls sideways");
  for (const e of document.querySelectorAll(".telefon *")) {
    const r = e.getBoundingClientRect();
    if (!r.width || e.closest("svg, .yuz")) continue;
    const ad = `${e.tagName}.${e.className} ${e.textContent.trim().slice(0, 24)}`;
    if (r.left < tel.left - 1 || r.right > tel.right + 1) bad.push(`${ad}: out of the phone`);
    if (e.scrollWidth > e.clientWidth + 2 && e.clientWidth && getComputedStyle(e).display !== "inline" && !e.querySelector(".yuz")) bad.push(`${ad}: wider than its box`);
    if (e.tagName === "BUTTON" && (r.height < 40 || r.width < 40)) bad.push(`${ad}: ${Math.round(r.width)}x${Math.round(r.height)}`);
    if (e.children.length === 0 && e.textContent.trim()) {
      const one = document.createRange(); one.selectNodeContents(e);
      const words = e.textContent.trim().split(/\s+/).length;
      const lines = new Set([...one.getClientRects()].map((q) => Math.round(q.top))).size;
      if (lines > words) bad.push(`${ad}: a word is broken`);
      if (parseFloat(getComputedStyle(e).fontSize) < 12) bad.push(`${ad}: smaller than 12 px`);
    }
  }
  return bad;
});

try {
  for (const [w, h] of [[1210, 756], [1920, 1000], [390, 632], [320, 568], [844, 390]]) {
    for (const lang of ["tr", "en", "pl"]) {
      const { context, page, errors } = await open({ w, h, lang });
      assert.deepEqual(await kusur(page), [], `home ${w} ${lang}`);
      for (const uyg of ["mesaj", "rehber", "banka", "bina", "pazar", "garaj", "sans", "vatandas"]) {
        await page.click(`.tel-uygular [data-uyg=${uyg}]`);
        await page.waitForSelector(`.telefon[data-uygulama=${uyg}]`);
        assert.deepEqual(await kusur(page), [], `${uyg} ${w} ${lang}`);
        if (uyg === "rehber") {
          await page.click("[data-uyg^=kisi-]");
          assert.deepEqual(await kusur(page), [], `a contact ${w} ${lang}`);
          await page.keyboard.press("Escape");
          await page.waitForSelector(".tel-liste");
        }
        await page.keyboard.press("Escape");
        await page.waitForSelector('.telefon[data-uygulama="ev"]');
      }
      assert.deepEqual(errors, []);
      await context.close();
    }
  }

  const { context, page, errors } = await open({ w: 390, h: 632 });
  await page.click("[data-uyg=pazar]");
  await page.click('[data-tel="al:metre"]');
  await page.click('.tel-bas [data-uyg=""]');
  await page.click("[data-uyg=rehber]");
  await page.click("[data-uyg=kisi-r3]");
  await page.click('[data-tel="hediye:r3:metre"]');
  assert.match(await page.textContent(".tel-cevap"), /Elif/);
  await page.click(".tel-isler [data-kapi]");
  await page.waitForSelector(".kapi-ic");
  await page.keyboard.press("Escape");
  await page.waitForSelector(".kapi-ic", { state: "detached" });
  const kalan = await cuzdan(page);
  assert.ok(kalan < 3000);
  await page.reload();
  await page.click("#menu-continue");
  await page.click(".sekmeler [data-pane=phone]");
  assert.equal(await cuzdan(page), kalan, "bought once, paid once, saved");
  await page.click(".tel-uygular [data-uyg=yardim]");
  await page.waitForSelector(".yardim-ic");
  assert.deepEqual(errors, []);
  await context.close();
  console.log("Apartman phone: five sizes, three languages, seven apps, a present and a reload: fine");
} finally {
  await browser.close();
  server.close();
}
