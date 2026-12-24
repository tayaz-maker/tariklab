// The small news card of the shared liveliness layer in the six games that use
// it. On a phone it may only stand on free ground: never on a button, a menu or
// words, and it leaves when the page moves under it. At a desk it keeps the
// corner of its profile. What lies under the card is read by hit tests here,
// independent of the layer's own search.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { chromium } from "playwright";

const origin = process.env.GAME_E2E_ORIGIN || "http://127.0.0.1:8083";
const out = `${process.env.RUNNER_TEMP || "/tmp"}/screenshots/canlilik-haber`;
mkdirSync(out, { recursive: true });
const server = process.env.GAME_E2E_ORIGIN
  ? null
  : spawn("npm", ["run", "dev", "--", "--host", "127.0.0.1", "--port", "8083"], {
      stdio: "inherit",
    });

const tap = async (page, selector, text, wait = 600) => {
  const found = text ? page.locator(selector, { hasText: text }) : page.locator(selector);
  await found.locator("visible=true").first().click();
  await page.waitForTimeout(wait);
};
/** How each game is started, and its ways to other screens. */
const GAMES = {
  racon: {
    path: "/games/racon/index.html",
    screens: '[data-act="nav"]',
    start: async (page) => {
      await tap(page, 'button[data-act="menu"]', "Yeni oyun");
      await page.locator("#lakap").fill("Deneme");
      await tap(page, 'button[data-act="menu"]', "Devam");
      await tap(page, '[data-act="origin"]', "Köyden", 1200);
      await tap(page, "button", "Kahveye gir", 900);
    },
  },
  "tc-sim": {
    path: "/games/tc-sim/index.html",
    screens: ".side-nav [data-view]",
    start: async (page) => {
      await tap(page, "#show-creation-form");
      await page.locator("form input").locator("visible=true").first().fill("Deneme");
      await tap(page, "button", "yeni hayat", 1500);
    },
  },
  "tc-sim-boardworld": {
    path: "/games/tc-sim-boardworld/index.html",
    screens: ".primary-nav [data-tab]",
    start: async (page) => {
      await page.locator("#character-name").fill("Deneme");
      await tap(page, "[data-testid=create-game]", null, 3000);
    },
  },
  apartman: {
    path: "/games/apartman/index.html",
    // The card stands on the picture of the estate. A machine without a graphics card opens the 2D plan first,
    // so the test plays as somebody who has asked for the 3D estate.
    prefs: ["tariklab.apartman.map", JSON.stringify({ mode: "3d", anyway: true })],
    // Which neighbours have a matter, and so where their faces hang over the picture, is drawn by lot. In some
    // draws they leave no room for a card, which then rightly stays away. The check wants one that has room.
    lot: 1,
    // Lines are long and short, and the layer itself keeps asking until one fits; so does the check.
    looks: 8,
    screens: ".sekmeler button",
    start: async (page) => {
      await tap(page, "#menu-new");
      await tap(page, "button", "2 blok");
      await tap(page, "#confirm-start", null, 1500);
    },
  },
  "son-kasaba": {
    path: "/games/son-kasaba/index.html",
    screens: "[data-screen]",
    start: async (page) => {
      await tap(page, "#menu-new");
      await page.locator("#town-name").fill("Deneme");
      await tap(page, "#confirm-start", null, 1500);
    },
  },
  "cete-savaslari": {
    path: "/cete-savaslari?sekme=sokak",
    screens: "nav button, nav a",
    // The city behind the screens flies to the place of the new screen; the card waits until it stands.
    moving: ".cete-igneler[data-ucus]",
    start: async (page) => {
      await tap(page, "button", "18 yaşından", 1200);
      await page.locator("#cete-player-name").fill("Halil");
      await tap(page, "button", "Kadıköy");
      await tap(page, "button", "Sokağa in", 2000);
      const install = page.getByRole("button", { name: "Tamam", exact: true });
      if (await install.isVisible()) await install.click();
    },
  },
};

/** One fresh card, finished with its entrance; null when the screen has no room. */
const card = (page) =>
  page.evaluate(async () => {
    document.querySelectorAll(".cl-pulse").forEach((node) => node.remove());
    window.TarikCanlilik.pulseNow();
    const node = document.querySelector(".cl-pulse");
    if (!node) return null;
    const moves = node.getAnimations().map((a) => {
      const frames = a.effect.getKeyframes().map((f) => f.transform);
      a.finish();
      return frames;
    });
    const r = node.getBoundingClientRect();
    // The search for free ground writes its place on the card itself.
    const searched = node.style.translate === "none" || node.style.width !== "";
    return {
      searched,
      corner: [...node.classList].find((name) => name.startsWith("at-")),
      left: r.left,
      top: r.top,
      right: innerWidth - r.right,
      bottom: innerHeight - r.bottom,
      width: r.width,
      height: r.height,
      moves,
    };
  });
/** Controls, menus and words under the card on the screen. */
const covered = (page) =>
  page.evaluate(() => {
    const r = document.querySelector(".cl-pulse").getBoundingClientRect(),
      pressed =
        "a[href],button,input,select,textarea,summary,label,nav,[role=button],[role=tab],[role=link],[role=menuitem],[role=navigation],[role=tablist],[role=menu]",
      out = new Set(),
      name = (el) => (el.textContent || el.tagName).trim().replace(/\s+/g, " ").slice(0, 30);
    for (let x = r.left + 1; x < r.right; x += 5)
      for (let y = r.top + 1; y < r.bottom; y += 4) {
        const top = document.elementFromPoint(x, y);
        if (!top) continue;
        const control = top.closest(pressed);
        if (control) out.add(`press: ${name(control)}`);
        else if (getComputedStyle(top).cursor === "pointer") out.add(`pointer: ${name(top)}`);
      }
    const words = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT),
      range = document.createRange();
    while (words.nextNode()) {
      const node = words.currentNode,
        parent = node.parentElement;
      if (!node.nodeValue.trim() || !parent.checkVisibility({ visibilityProperty: true })) continue;
      range.selectNodeContents(node);
      for (const q of range.getClientRects()) {
        const left = Math.max(q.left, r.left),
          right = Math.min(q.right, r.right),
          above = Math.max(q.top, r.top),
          below = Math.min(q.bottom, r.bottom);
        if (right - left < 1 || below - above < 1) continue;
        const top = document.elementFromPoint((left + right) / 2, (above + below) / 2);
        if (top && (top.contains(node) || parent.contains(top))) out.add(`read: ${name(parent)}`);
      }
    }
    return [...out];
  });

const results = {},
  errors = [];
let browser, page;
const open = async (game, options) => {
  const context = await browser.newContext({ serviceWorkers: "block", ...options });
  if (game.prefs) await context.addInitScript(([key, value]) => localStorage.setItem(key, value), game.prefs);
  if (game.lot) await context.addInitScript((lot) => { crypto.getRandomValues = (a) => a.fill(lot); }, game.lot);
  page = await context.newPage();
  page.setDefaultTimeout(15000);
  page.on("pageerror", (e) => errors.push(String(e)));
  await page.goto(origin + game.path, { waitUntil: "load", timeout: 90000 });
  await page.waitForFunction(() => window.TarikCanlilik?.running, null, { timeout: 30000 });
  await game.start(page);
  return context;
};
const gone = () =>
  page.waitForFunction(() => !document.querySelector(".cl-pulse:not(.is-out)"), null, {
    timeout: 2500,
  });

try {
  if (server)
    for (let i = 0; ; i++) {
      const up = await fetch(`${origin}/games/racon/index.html`).then(
        (r) => r.ok,
        () => false,
      );
      if (up) break;
      assert.ok(i < 60, "the development server never came up");
      await new Promise((done) => setTimeout(done, 1000));
    }
  browser = await chromium.launch({
    executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH || undefined,
    args: ["--no-sandbox"],
  });

  for (const [slug, game] of Object.entries(GAMES)) {
    const profile = await (await fetch(`${origin}/games/shared/canlilik/${slug}.js`)).text();
    if (!/\bpulse:\s*\{/.test(profile)) {
      // The game gave the card up; there is nothing to check in it.
      results[slug] = "no card";
      continue;
    }
    const count = (results[slug] = { screens: 0, shown: 0 });
    let context = await open(game, {
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true,
    });
    const tour = async (where) => {
      const room = await page.evaluate(() => document.scrollingElement.scrollHeight - innerHeight);
      for (const part of room > 60 ? [0, 0.5, 1] : [0]) {
        await page.evaluate((y) => scrollTo(0, y), Math.round(room * part));
        await page.waitForTimeout(200);
        if (game.moving) await page.locator(game.moving).waitFor({ state: "detached", timeout: 4000 });
        count.screens++;
        let box = await card(page);
        for (let look = 1; !box && look < (game.looks || 1); look++) box = await card(page);
        if (!box) continue;
        count.shown++;
        const label = `${slug}, ${where}, scrolled ${part}`;
        assert.deepEqual(await covered(page), [], `${label}: the card lies on something`);
        assert.ok(box.searched, `${label}: the card did not look for free ground`);
        assert.ok(
          Math.min(box.left, box.top, box.right, box.bottom) >= 11,
          `${label}: at the edge`,
        );
        assert.ok(
          box.moves
            .flat()
            .every((move) => /^(none|translateX\(0px\)|undefined)$/.test(String(move))),
          `${label}: it slides in over its neighbours`,
        );
      }
      await page.evaluate(() => scrollTo(0, 0));
    };
    await tour("start");
    const ways = page.locator(game.screens);
    for (let i = 0; i < Math.min(await ways.count(), 6); i++) {
      const way = ways.nth(i);
      if (await way.isVisible()) await way.click();
      else await way.evaluate((node) => node.click());
      await page.waitForTimeout(400);
      await tour(`screen ${i + 1}`);
    }
    assert.ok(count.shown > 0, `${slug}: no screen of a phone had room for the card`);
    if (await card(page)) await page.screenshot({ path: `${out}/${slug}-phone.png` });

    // The page moves, or something opens under the card: it leaves.
    if (slug === "tc-sim") {
      const again = async () => {
        for (let i = 0; i < 8; i++) {
          const box = await card(page);
          if (box) return box;
          await page.evaluate((y) => scrollTo(0, y), 140 * (i + 1));
          await page.waitForTimeout(250);
        }
        throw new Error("no room for the card anywhere");
      };
      await again();
      await page.evaluate(() => scrollBy(0, 60));
      await gone();
      const box = await again();
      await page.evaluate(({ left, top }) => {
        const button = document.createElement("button");
        button.id = "opened-under-it";
        button.textContent = "Aç";
        button.style.cssText = `position:fixed;left:${left + 10}px;top:${top + 10}px;z-index:9`;
        document.body.append(button);
      }, box);
      await gone();
      // A screen full of buttons has no room: nothing is shown, and the line is not used up.
      await page.evaluate(() => {
        document.querySelector("#opened-under-it").style.cssText =
          "position:fixed;inset:0;z-index:9";
      });
      assert.equal(await page.evaluate(() => window.TarikCanlilik.pulseNow()), false);
      assert.equal(await page.locator(".cl-pulse:not(.is-out)").count(), 0);
    }
    await context.close();

    // At a desk nothing changed: the corner of the profile, whatever lies under it.
    context = await open(game, { viewport: { width: 1280, height: 800 } });
    const box = await card(page);
    assert.ok(box, `${slug}: the card is always shown at a desk`);
    assert.ok(box.corner && !box.searched, `${slug}: the card left its corner at a desk`);
    const [, row, side] = box.corner.split("-");
    if (side !== "center")
      assert.ok(box[side] >= 15 && box[side] < 330, `${slug}: ${side} ${box[side]}`);
    assert.ok(box[row] >= 15 && box[row] < 330, `${slug}: ${row} ${box[row]}`);
    assert.ok(box.width <= 330.5);
    await page.screenshot({ path: `${out}/${slug}-desk.png` });
    await context.close();
  }
  assert.deepEqual(errors, []);
} catch (error) {
  if (page && !page.isClosed())
    await page.screenshot({ path: `${out}/failure.png` }).catch(() => {});
  throw error;
} finally {
  writeFileSync(`${out}/results.json`, JSON.stringify({ results, errors }, null, 2));
  await browser?.close();
  server?.kill("SIGTERM");
}
console.log(JSON.stringify(results));
