/**
 * Çete Savaşları — scroll and frame regression (real browser).
 *
 * WHAT THIS GUARDS
 * The navigation must never leave the screen. In the first layout the page was up to 5.7 screens long
 * and an `overflow-x: hidden` on `.game-shell` once turned the shell into a scroll container, which
 * carried the sticky navigation away. The game is now one screen: the document does not scroll at all,
 * the city, the deck and the tabs keep their places, and a card that has more to say scrolls inside
 * itself. This drives the real app and measures exactly that:
 *   - the document has nothing to scroll, in either direction, on any tab;
 *   - all five tabs and the telephone stay on the screen, under the finger and with their whole word;
 *   - a long card scrolls inside itself, and neither a rerender nor a window over the game moves it;
 *   - wheel, keys and programmatic scrolling cannot push the frame away.
 *
 * Not part of `npm test`: CI has no browser. Run against a dev/preview server:
 *   npm run dev &  node scripts/cete-scroll-regression.mjs
 */
import { chromium } from "playwright-core";

const BASE = process.env.QA_BASE || process.env.CETE_BASE || "http://localhost:8080";
const EXEC = process.env.CHROMIUM_PATH || process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH || "/opt/pw-browsers/chromium";
const VIEWPORTS = [
  { w: 1366, h: 768 },
  { w: 1440, h: 900 },
  { w: 1920, h: 1080 },
  { w: 320, h: 640 },
  { w: 390, h: 844 },
  { w: 430, h: 932 },
  { w: 844, h: 390 },
];
const TABS = ["Ben", "İcraat", "Sokak", "Hayat", "Klinik", "Telefon"];

const results = [];
const check = (name, ok, detail) => {
  results.push({ name, ok, detail });
  console.log(`${ok ? "PASS" : "FAIL"} [${name}] ${detail}`);
};

async function boot(page) {
  await page.goto(`${BASE}/cete-savaslari`, { waitUntil: "domcontentloaded" });
  await page.getByRole("button", { name: "18 yaşından büyüğüm" }).click();
  await page.locator('input[placeholder="Örn. Halil"]').fill("Kaydırma");
  await page.getByRole("button", { name: "Sokağa in" }).click();
  await page.waitForSelector(".cete-serit .cete-kart");
  await page.waitForTimeout(500);
}

const frame = (page) =>
  page.evaluate(() => {
    const root = document.scrollingElement;
    const tabs = [...document.querySelectorAll(".game-shell .cete-sekme")].filter((e) => e.getClientRects().length);
    return {
      y: Math.round(window.scrollY),
      x: Math.round(window.scrollX),
      extraY: root.scrollHeight - window.innerHeight,
      extraX: root.scrollWidth - document.documentElement.clientWidth,
      tabs: tabs.map((e) => {
        const r = e.getBoundingClientRect();
        const word = e.querySelector("span:last-of-type") ?? e;
        const range = document.createRange();
        range.selectNodeContents(word);
        const text = range.getBoundingClientRect();
        const under = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
        return {
          word: word.textContent.trim(),
          onScreen: r.top >= -1 && r.bottom <= window.innerHeight + 1 && r.left >= -1 && r.right <= window.innerWidth + 1,
          whole: text.left >= r.left - 0.5 && text.right <= r.right + 0.5 && word.scrollWidth <= word.clientWidth + 1,
          reachable: !!under && (e === under || e.contains(under)),
          big: r.width >= 40 && r.height >= 40,
        };
      }),
    };
  });

const openTab = async (page, name) => {
  await page.locator(".game-shell .cete-sekme:visible", { hasText: name }).click();
  await page.waitForTimeout(500);
};
/** The tallest card of the open tab: which one it is and how far it can scroll. */
const longest = (page) =>
  page.evaluate(() => {
    let best = { id: "", more: 0, top: 0 };
    for (const card of document.querySelectorAll(".cete-serit .cete-kart"))
      for (const e of [card, ...card.querySelectorAll("*")]) {
        const o = getComputedStyle(e).overflowY;
        const more = e.scrollHeight - e.clientHeight;
        if ((o === "auto" || o === "scroll") && more > best.more) best = { id: card.dataset.kart, more, top: Math.round(e.scrollTop) };
      }
    return best;
  });
const inCard = (page, id, top) =>
  page.evaluate(
    ([id, top]) => {
      const card = document.querySelector(`.cete-serit .cete-kart[data-kart="${CSS.escape(id)}"]`);
      const e = [card, ...card.querySelectorAll("*")].find((x) => /auto|scroll/.test(getComputedStyle(x).overflowY) && x.scrollHeight > x.clientHeight + 1);
      if (top !== null && e) e.scrollTop = top;
      return e ? Math.round(e.scrollTop) : null;
    },
    [id, top ?? null],
  );

const browser = await chromium.launch({ executablePath: EXEC, args: ["--no-sandbox"] });

for (const vp of VIEWPORTS) {
  const phone = vp.w < 768 || vp.h < 500;
  const context = await browser.newContext({ viewport: { width: vp.w, height: vp.h }, isMobile: phone, hasTouch: phone });
  const page = await context.newPage();
  const pageErrors = [];
  page.on("pageerror", (e) => pageErrors.push(String(e)));
  await boot(page);
  const tag = `${vp.w}x${vp.h}`;

  for (const name of TABS) {
    await openTab(page, name);
    // the old way to lose the navigation: go to the end of the page, by code, by wheel and by key
    await page.evaluate(() => window.scrollTo(9999, 99999));
    if (!phone) {
      await page.mouse.move(vp.w * 0.7, vp.h * 0.8);
      await page.mouse.wheel(0, 3000);
    }
    await page.keyboard.press("End");
    await page.waitForTimeout(150);
    const f = await frame(page);
    check(`${tag} ${name} one-screen`, f.extraY <= 1 && f.extraX <= 1 && f.y === 0 && f.x === 0, `document larger by ${f.extraX}x${f.extraY}px, scrolled to ${f.x},${f.y}`);
    const bad = f.tabs.filter((t) => !(t.onScreen && t.whole && t.reachable && t.big));
    check(`${tag} ${name} tabs`, f.tabs.length === TABS.length && f.tabs.every((t, i) => t.word === TABS[i]) && !bad.length, `${f.tabs.length} tabs, wrong: ${JSON.stringify(bad)}`);
  }

  // a card with more to say keeps the reader's place: through a rerender and through a window over the game
  await openTab(page, "Sokak");
  const card = await longest(page);
  if (card.more > 24) {
    const at = await inCard(page, card.id, Math.min(card.more, 60));
    await page.evaluate(() => [...document.querySelectorAll("button")].find((b) => /^1 saat geçir$/.test(b.textContent.trim()))?.click());
    await page.waitForTimeout(500);
    const afterTick = await inCard(page, card.id);
    check(`${tag} rerender-keeps-place`, Math.abs(afterTick - at) <= 12, `card ${card.id}: ${at} -> ${afterTick} of ${card.more}`);
    await page.getByRole("button", { name: "Detay" }).click();
    await page.locator(".cete-detay").getByRole("button", { name: /Nasıl Oynanır/ }).click();
    await page.waitForTimeout(450);
    await page.keyboard.press("Escape");
    await page.waitForTimeout(450);
    const afterModal = await inCard(page, card.id);
    check(`${tag} modal-keeps-place`, Math.abs(afterModal - afterTick) <= 12, `card ${card.id}: ${afterTick} -> ${afterModal}`);
  }
  check(`${tag} no-page-errors`, pageErrors.length === 0, pageErrors.slice(0, 2).join(" | ") || "none");
  await context.close();
}

await browser.close();

const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} scroll regression checks passed`);
if (failed.length) {
  console.log("FAILURES:");
  for (const f of failed) console.log(` - [${f.name}] ${f.detail}`);
  process.exit(1);
}
