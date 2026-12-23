// The built game in every size the site supports: nothing wider than the window,
// nothing cut off, buttons big enough for a finger, words readable on their
// ground, in three languages. Uses .output/public (run the build first).
import assert from "node:assert/strict";
import { mkdirSync, writeFileSync } from "node:fs";
import { chromium } from "playwright";
import { createStaticGameServer } from "./static-game-server.mjs";
import { runCampaign, playYear } from "./hanedanian-campaign-probe.mjs";
import { createGame, dispatch } from "../public/games/hanedanian/engine.js";
import { stream } from "../public/games/hanedanian/world.js";
import { encodeSave } from "../public/games/hanedanian/save.js";
import { GAME, ready, drawn, settle, importText, layout, targets, tapPlace } from "./hanedanian-page.mjs";

const out = `${process.env.RUNNER_TEMP || "/tmp"}/screenshots/hanedanian-quality`;
mkdirSync(out, { recursive: true });
const SIZES = [[320, 568], [360, 800], [390, 844], [430, 932], [640, 360], [740, 390], [844, 390], [768, 1024], [820, 1180], [1024, 768], [1280, 720], [1280, 800], [1440, 900], [1920, 1080]];

/** A campaign in the middle of its story, with a decision waiting. */
function middle() {
  const s = createGame({ seed: "TL-QUALITY", founder: "hatip", sex: "f", name: "Kutluoğlu" }),
    random = stream("quality"),
    log = { orders: 0, choices: 0, refused: 0 };
  while (!s.result) {
    if (s.year >= 30 && s.pending.length) return s;
    playYear(s, "council", random, log);
    if (!s.pending.length && !s.result) dispatch(s, { type: "endYear" });
  }
  return s;
}
const story = encodeSave(middle()),
  ending = encodeSave(runCampaign("TL-QUALITY-END", { policy: "human" }).state);

/** Contrast of every visible word against the colour behind it, where that ground is a plain colour. */
const faint = (page) =>
  page.evaluate(() => {
    const rgb = (text) => text.match(/[\d.]+/g).map(Number),
      light = ([r, g, b]) => [r, g, b].map((v) => (v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4).reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
    const root = document.querySelector("#dialog[open]") || document.querySelector("#board:not([hidden])") || document.querySelector("#panel") || document.body,
      bad = [];
    for (const node of root.querySelectorAll("*")) {
      const own = [...node.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
      if (!own || !node.checkVisibility({ visibilityProperty: true, opacityProperty: true }) || node.closest("[disabled],[aria-disabled=true],svg,.sr")) continue;
      let ground = null,
        opacity = 1;
      for (let p = node; p; p = p.parentElement) {
        const c = getComputedStyle(p);
        opacity *= Number(c.opacity);
        const colour = rgb(c.backgroundColor);
        if (colour.length === 3 || colour[3] === 1) {
          ground = colour;
          break;
        }
      }
      if (!ground || opacity < 1) continue;
      const style = getComputedStyle(node),
        [a, b] = [light(rgb(style.color)), light(ground)].sort((x, y) => y - x),
        ratio = (a + 0.05) / (b + 0.05),
        large = parseFloat(style.fontSize) >= 24 || (parseFloat(style.fontSize) >= 18.66 && Number(style.fontWeight) >= 700);
      if (ratio < (large ? 3 : 4.5)) bad.push(`${node.textContent.trim().slice(0, 40)} ${ratio.toFixed(2)}`);
      if (parseFloat(style.fontSize) < 12.5) bad.push(`${node.textContent.trim().slice(0, 40)} ${style.fontSize}`);
    }
    return [...new Set(bad)];
  });

/** The first view: no strip of open sea on one side while land is cut off on the other. */
const wasted = (page) =>
  page.evaluate(() => {
    const m = window.hanedanianMap,
      [left, top, right, bottom] = m.geo.box,
      a = m.toScreen(left, top),
      z = m.toScreen(right, bottom),
      room = [[a.x - m.insets.left, m.w - m.insets.right - z.x], [a.y - m.insets.top, m.h - m.insets.bottom - z.y]];
    return room.filter((pair) => Math.min(...pair) < 0 && Math.max(...pair) > 30);
  });

const server = createStaticGameServer(new URL("../.output/public", import.meta.url).pathname);
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const origin = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH || undefined, args: ["--no-sandbox"] });
const results = [],
  errors = [];
let page;
try {
  for (const [i, [width, height]] of SIZES.entries()) {
    const lang = ["tr", "en", "pl"][i % 3],
      touch = width < 900;
    const context = await browser.newContext({ viewport: { width, height }, isMobile: touch, hasTouch: touch, reducedMotion: "reduce", serviceWorkers: "block" });
    await context.addInitScript((l) => {
      localStorage.setItem("tariklab.language", l);
      localStorage.setItem("tariklab::hanedanian:intro", "1");
    }, lang);
    page = await context.newPage();
    page.setDefaultTimeout(15000);
    page.on("pageerror", (e) => errors.push(`${width}x${height}: ${e}`));
    page.on("console", (m) => m.type() === "error" && errors.push(`${width}x${height}: ${m.text()}`));
    const look = async (name) => {
      const label = `${lang} ${width}x${height} ${name}`;
      await page.evaluate(() => (document.querySelector("#toast").hidden = true));
      await page.waitForTimeout(90);
      results.push(await layout(page, label));
      if (touch) await targets(page, label);
      assert.deepEqual(await faint(page), [], `${label}: words too faint or too small`);
    };
    const open = async (raw) => {
      await page.goto(origin + GAME + "index.html");
      await ready(page);
      await importText(page, raw);
      await drawn(page);
    };
    await page.goto(origin + GAME + "index.html");
    await ready(page);
    await look("welcome");
    await page.locator('[data-action="new"]').first().click();
    await look("new house");
    await open(story);
    assert.deepEqual(await wasted(page), [], `${width}x${height}: the first view shows sea instead of land`);
    await page.locator("#dialog.event").waitFor();
    await look("decision");
    await page.screenshot({ path: `${out}/decision-${width}x${height}.png` });
    await settle(page);
    await page.locator('#tabs [data-board="council"]').click();
    await look("council");
    for (const board of ["family", "houses", "realm", "saga"]) {
      await page.locator(`#tabs [data-board="${board}"]`).click();
      await look(board);
    }
    await page.locator('#board [data-action="close-board"]').click();
    await page.locator('#hand [data-action="person"]').first().click();
    await look("person");
    if (await page.locator('#panel [data-action="job"][data-job="build"]').count()) {
      await page.locator('#panel [data-action="job"][data-job="build"]').click();
      await look("choosing");
      await tapPlace(page, (await page.evaluate(() => [...window.hanedanianMap.view.targets]))[0], touch);
      await page.locator('#dialog [data-action="confirm"]').waitFor();
      await look("order paper");
      await page.locator('#dialog [data-action="cancel-draft"]').click();
    }
    await page.screenshot({ path: `${out}/map-${width}x${height}.png` });
    await page.locator("#menu-button").click();
    await look("menu");
    await page.locator('#dialog [data-action="help"]').click();
    await look("help");
    await open(ending);
    await page.locator("#dialog.finale").waitFor();
    await look("ending");
    // The window with the pictures: while it draws, and with the card in it, whole and not wider than the window.
    await page.locator('#dialog [data-action="share"]').click();
    await page.locator("#dialog.sharing .picture img").waitFor();
    await look("card");
    const shown = await page.evaluate(() => {
      const img = document.querySelector("#dialog .picture img").getBoundingClientRect(),
        box = document.querySelector("#dialog .picture").getBoundingClientRect();
      return { inside: img.left >= box.left - 0.5 && img.right <= box.right + 0.5 && img.top >= box.top - 0.5 && img.bottom <= box.bottom + 0.5, ratio: img.width / img.height, height: img.height };
    });
    assert.ok(shown.inside && Math.abs(shown.ratio - 0.8) < 0.01 && shown.height > 110, `${width}x${height}: ${JSON.stringify(shown)}`);
    await page.screenshot({ path: `${out}/card-${width}x${height}.png` });
    await context.close();
  }
  assert.deepEqual(errors, []);
  console.log(JSON.stringify({ status: "PASS", sizes: SIZES.length, checks: results.length, errors }));
} catch (error) {
  if (page && !page.isClosed()) await page.screenshot({ path: `${out}/failure.png` }).catch(() => {});
  throw error;
} finally {
  writeFileSync(`${out}/results.json`, JSON.stringify({ results, errors }, null, 2));
  await browser.close();
  await new Promise((r) => server.close(r));
}
