// HANEDANIAN in a real Chromium: a new house, the map by mouse, finger and
// keyboard, an order, years, saves, a broken save, and the game without network.
// No request interception, no fake storage. HANEDANIAN_SOAK_MS adds a long run.
import assert from "node:assert/strict";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { spawn } from "node:child_process";
import { chromium } from "playwright";
import { decodeSave, encodeSave } from "../public/games/hanedanian/save.js";
import { createGame, dispatch, nextChore, optionsOf, PLAYER } from "../public/games/hanedanian/engine.js";
import { runCampaign } from "./hanedanian-campaign-probe.mjs";
import { GAME, SAVE_DB, JOURNAL, ready, drawn, settle, startHouse, resume, exportState, manualSave, importText, placeOf, tapPlace, endYear, layout, targets } from "./hanedanian-page.mjs";

const origin = process.env.GAME_E2E_ORIGIN || "http://127.0.0.1:8082",
  out = `${process.env.RUNNER_TEMP || "/workspace"}/screenshots/hanedanian`;
mkdirSync(out, { recursive: true });
const results = [],
  errors = [];
const server = process.env.GAME_E2E_ORIGIN ? null : spawn("npm", ["run", "dev", "--", "--host", "127.0.0.1", "--port", "8082"], { stdio: "inherit" });
let browser, page;

async function open(options, { lang = "tr", quiet = false } = {}) {
  const context = await browser.newContext(options);
  await context.addInitScript((l) => localStorage.getItem("tariklab.language") || localStorage.setItem("tariklab.language", l), lang);
  page = await context.newPage();
  page.setDefaultTimeout(15000);
  page.on("pageerror", (e) => errors.push(String(e)));
  if (!quiet) page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  await page.goto(origin + GAME + "index.html");
  await ready(page);
  return context;
}
const shot = (name) => page.screenshot({ path: `${out}/${name}.png` });
async function check(label, touch) {
  results.push(await layout(page, label));
  if (touch) await targets(page, label);
}
async function fingers(points, type) {
  const client = (page.touchClient ||= await page.context().newCDPSession(page));
  await client.send("Input.dispatchTouchEvent", { type, touchPoints: points.map((p, id) => ({ ...p, id, radiusX: 4, radiusY: 4, force: 1 })) });
}
const mapData = (key) => page.locator("#world-map").getAttribute(`data-${key}`);
/** What tells an app from a web page: it answers at once, nothing stays lit, nothing gets selected, a trembling finger counts. */
async function phoneFeel() {
  const spot = '#map-tools [data-action="map-all"]',
    look = () => page.locator(spot).evaluate((n) => ((c) => [c.backgroundColor, c.transform, c.filter, c.boxShadow].join(" "))(getComputedStyle(n))),
    resting = await look(),
    box = await page.locator(spot).boundingBox();
  assert.equal(await page.evaluate(() => matchMedia("(hover: hover)").matches), false, "this is a finger, not a mouse");
  await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
  await page.waitForTimeout(400);
  assert.equal(await page.locator(spot).evaluate((n) => n.matches(":hover")), true, "the tap leaves :hover behind, as on a real phone");
  assert.equal(await look(), resting, "a tapped button stays lit after the finger is gone");
  // The pressed look, held by the browser's own switch: a test finger cannot hold a button down.
  const client = await page.context().newCDPSession(page);
  await client.send("DOM.enable");
  await client.send("CSS.enable");
  const { root } = await client.send("DOM.getDocument", { depth: 0 }),
    { nodeId } = await client.send("DOM.querySelector", { nodeId: root.nodeId, selector: spot });
  await client.send("CSS.forcePseudoState", { nodeId, forcedPseudoClasses: ["active"] });
  await page.waitForTimeout(260);
  assert.notEqual(await look(), resting, "a pressed button shows that it is pressed");
  await client.detach();
  // The words of a control cannot be selected and no grey flash is painted; the story itself can be copied.
  const words = await page.evaluate(() => {
    const pick = (n) => (getSelection().selectAllChildren(n), String(getSelection()).trim()),
      buttons = [...document.querySelectorAll("button")].filter((n) => n.checkVisibility({ visibilityProperty: true }) && n.textContent.trim()),
      out = {
        buttons: buttons.length,
        chosen: buttons.filter((n) => pick(n) || getComputedStyle(n).userSelect !== "none").map((n) => n.textContent),
        flash: buttons.filter((n) => getComputedStyle(n).webkitTapHighlightColor !== "rgba(0, 0, 0, 0)").length,
        story: getComputedStyle(document.querySelector("#panel .panel-body")).userSelect,
      };
    getSelection().removeAllRanges();
    return out;
  });
  assert.ok(words.buttons >= 10 && words.story !== "none", JSON.stringify(words));
  assert.deepEqual([words.chosen, words.flash], [[], 0], "button texts that a long press would select");
  // A finger that trembles by a few pixels still chooses a province.
  const home = (await exportState(page)).houses.h0.capital,
    at = await placeOf(page, home);
  await fingers([at], "touchStart");
  for (const [dx, dy] of [[4, 3], [-3, 5], [2, -4], [5, 1]]) await fingers([{ x: at.x + dx, y: at.y + dy }], "touchMove");
  await fingers([], "touchEnd");
  await page.waitForFunction((id) => document.querySelector("#world-map").dataset.selected === String(id), home);
  await page.locator('#panel [data-action="close-panel"]').click();
}

try {
  let up = false;
  for (let i = 0; i < 150 && !up; i++) {
    try {
      up = (await fetch(origin + GAME + "index.html")).ok;
    } catch {
      /* The development server is still starting. */
    }
    if (!up) await new Promise((r) => setTimeout(r, 200));
  }
  assert.ok(up, "server ready");
  browser = await chromium.launch({ headless: true, executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH || undefined, args: ["--no-sandbox"] });

  /* ---- the first years, on two desktops and two phones ---- */
  for (const [width, height, touch] of [[1280, 720, false], [1920, 1080, false], [360, 800, true], [390, 844, true]]) {
    const context = await open({ viewport: { width, height }, isMobile: touch, hasTouch: touch, deviceScaleFactor: touch ? 2 : 1 });
    await check(`${width}:welcome`, touch);
    // The introduction is shown once and says what the game is about.
    await page.locator('[data-action="new"]').first().click();
    await check(`${width}:new house`, touch);
    await page.locator('#new-form input[name="name"]').fill("Yazhan");
    await page.locator('#new-form input[name="seed"]').fill("TL-BROWSER-ACCEPTANCE");
    await page.locator('#new-form button[type="submit"]').click();
    await drawn(page);
    assert.equal(await page.locator('#dialog [data-action="intro-next"]').count(), 1, "a new player gets the introduction");
    await check(`${width}:introduction`, touch);
    for (let i = 0; i < 3; i++) await page.locator('#dialog [data-action="intro-next"]').click();
    await page.locator("#dialog").waitFor({ state: "hidden" });
    assert.match(await page.locator("#topbar").innerText(), /Senin oyun 2, gereken 28/, "the goal is always on the screen");
    await check(`${width}:map`, touch);

    // Map: zoom, drag without choosing, choose, keyboard.
    const box = await page.locator("#world-map").boundingBox(),
      x = box.x + box.width * 0.35,
      y = box.y + box.height * 0.45,
      zoom = await mapData("zoom");
    if (touch) {
      await fingers([{ x: x - 25, y }, { x: x + 25, y }], "touchStart");
      for (const d of [35, 48, 62]) await fingers([{ x: x - d, y }, { x: x + d, y }], "touchMove");
      await fingers([], "touchEnd");
    } else {
      await page.mouse.move(x, y);
      await page.mouse.wheel(0, -260);
    }
    await page.waitForFunction((before) => document.querySelector("#world-map").dataset.zoom !== before, zoom);
    const center = await mapData("center"),
      chosen = await mapData("selected");
    if (touch) {
      await fingers([{ x, y }], "touchStart");
      for (const d of [20, 50, 85]) await fingers([{ x: x - d, y: y + d / 4 }], "touchMove");
      await fingers([], "touchEnd");
    } else {
      await page.mouse.move(x, y);
      await page.mouse.down();
      await page.mouse.move(x - 110, y + 25, { steps: 8 });
      await page.mouse.up();
    }
    await page.waitForFunction((before) => document.querySelector("#world-map").dataset.center !== before, center);
    assert.equal(await mapData("selected"), chosen, "dragging does not choose a province");
    const start = await exportState(page),
      home = start.houses.h0.capital;
    if (touch) await phoneFeel();
    await tapPlace(page, home, touch);
    await page.waitForFunction((id) => document.querySelector("#world-map").dataset.selected === String(id), home);
    assert.match(await page.locator("#panel").innerText(), /Senin ilin/);
    await check(`${width}:province`, touch);
    await shot(`province-${width}`);
    await page.locator("#world-map").focus();
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("ArrowLeft");
    await page.keyboard.press("Escape");

    // One free person marches: the paper shows the odds, the order takes gold and soldiers.
    await page.locator('#hand [data-action="person"]').first().click();
    await check(`${width}:person`, touch);
    const who = await page.locator('#panel [data-action="job"][data-job="war"]').getAttribute("data-who");
    await page.locator('#panel [data-action="job"][data-job="war"]').click();
    await page.locator("#map-note").waitFor();
    await check(`${width}:choosing`, touch);
    await shot(`choosing-${width}`);
    const goals = await page.evaluate(() => [...window.hanedanianMap.view.targets]);
    assert.ok(goals.length >= 2, "there is somewhere to march");
    await tapPlace(page, goals[0], touch);
    await page.locator('#dialog [data-action="confirm"]').waitFor();
    assert.match(await page.locator("#dialog .odds").first().innerText(), /%\s?\d+|\d+\s?%/);
    await check(`${width}:order paper`, touch);
    await shot(`paper-${width}`);
    // Whoever is chosen from the row of faces stays in sight, first or last.
    const faces = page.locator('#dialog .who-row .pick:not([disabled])');
    for (const face of [faces.last(), page.locator(`#dialog .who-row [data-value="${who}"]`)]) {
      const value = await face.getAttribute("data-value");
      await face.click();
      const seen = await page.evaluate(() => {
        const row = document.querySelector("#dialog .who-row"),
          a = row.getBoundingClientRect(),
          b = row.querySelector(".pick.on").getBoundingClientRect();
        return { value: row.querySelector(".pick.on").dataset.value, inside: b.left >= a.left - 1 && b.right <= a.right + 1 };
      });
      assert.deepEqual(seen, { value, inside: true }, "the chosen face is out of sight");
    }
    await page.locator('#dialog [data-action="confirm"]').click();
    await page.locator('#dialog [data-action="next"]').waitFor();
    await check(`${width}:battle`, touch);
    await shot(`battle-${width}`);
    const marched = await exportState(page);
    assert.ok(marched.houses.h0.gold < start.houses.h0.gold, "a march costs gold");
    assert.equal(marched.people[who].busy, marched.year, "nobody works twice a year");

    // The boards, then two years.
    for (const board of ["family", "houses", "realm", "saga"]) {
      await page.locator(`#tabs [data-board="${board}"]`).click();
      await page.locator("#board h2").waitFor();
      await check(`${width}:${board}`, touch);
      if (width === 1280 || width === 390) await shot(`${board}-${width}`);
    }
    await page.locator('#board [data-action="close-board"]').click();
    if (await page.locator('[data-action="chores"]').isVisible()) await page.locator('[data-action="chores"]').click();
    await endYear(page);
    await endYear(page);
    const later = await exportState(page);
    assert.equal(later.year, start.year + 2);
    await manualSave(page);
    await page.reload();
    await resume(page);
    const back = await exportState(page);
    assert.deepEqual(back.houses, later.houses, "a reload brings back the same campaign");
    assert.deepEqual(back.people, later.people);
    await shot(`map-${width}`);
    if (touch) {
      // The back button of the phone, then on from the stored campaign.
      await page.goto(`${origin}/credits.html`);
      await page.goBack();
      await resume(page);
      await check(`${width}:back`, touch);
    }
    results.push({ label: `${width}: played`, year: later.year });
    await context.close();
  }

  /* ---- language: the same campaign in three languages ---- */
  {
    const context = await open({ viewport: { width: 1280, height: 720 } }, { lang: "en" });
    await startHouse(page, { seed: "TL-WORDS" });
    assert.match(await page.locator("#topbar").innerText(), /You have \d+ votes/);
    const before = await exportState(page);
    for (const [lang, words] of [["pl", /Masz głosów/], ["tr", /Senin oyun/]]) {
      await page.evaluate((l) => {
        localStorage.setItem("tariklab.language", l);
        window.dispatchEvent(new Event("tlab-language"));
      }, lang);
      assert.match(await page.locator("#topbar").innerText(), words);
      assert.equal(await page.locator("html").getAttribute("lang"), lang);
    }
    assert.deepEqual(await exportState(page), before, "words never change the campaign");
    results.push({ label: "languages", passed: true });
    await context.close();
  }

  /* ---- without network: real worker, real IndexedDB, and a damaged save ---- */
  {
    const context = await open({ viewport: { width: 360, height: 800 }, isMobile: true, hasTouch: true }, { quiet: true });
    await startHouse(page, { seed: "TL-OFFLINE-REAL" });
    await page.waitForFunction(() => document.documentElement.dataset.offline === "true", null, { timeout: 30000 });
    await page.locator("#menu-button").click();
    assert.match(await page.locator("#dialog").innerText(), /Çevrimdışı oynanabilir/);
    await page.locator('#dialog [data-action="resume"]').click();
    await manualSave(page);
    const online = await exportState(page);
    await context.setOffline(true);
    await page.reload();
    await resume(page);
    assert.deepEqual((await exportState(page)).houses, online.houses);
    assert.equal(await page.evaluate(() => fetch(`/__uncached_probe__?t=${Date.now()}`).then(() => false, () => true)), true, "the network is really off");
    await endYear(page);
    await endYear(page);
    const later = await exportState(page);
    await page.waitForFunction(() => document.querySelector("#save-status").textContent === "Kayıtlı");
    await page.reload();
    await resume(page);
    assert.equal((await exportState(page)).year, later.year, "years played offline are kept");
    await page.locator("#menu-button").click();
    await page.locator('#dialog [data-action="load"]').click();
    await page.locator('#dialog [data-load="manual"]:not([disabled])').click();
    await page.waitForFunction((year) => document.querySelector("#topbar .date b").textContent.startsWith(String(year)), online.year);
    await settle(page);
    assert.equal((await exportState(page)).year, online.year, "the manual save is its own slot");
    await endYear(page);
    await page.waitForFunction(() => document.querySelector("#save-status").textContent === "Kayıtlı");
    // Leave the game, then damage the newest save of this test browser only.
    await context.setOffline(false);
    await page.goto(`${origin}/credits.html`);
    const previous = await page.evaluate(
      ({ db, journal }) =>
        new Promise((resolve, reject) => {
          localStorage.removeItem(journal);
          const request = indexedDB.open(db);
          request.onerror = () => reject(request.error);
          request.onsuccess = () => {
            const store = request.result.transaction("saves", "readwrite").objectStore("saves"),
              auto = store.get("auto"),
              before = store.get("previous");
            auto.onsuccess = () => store.put({ ...auto.result, raw: "broken" });
            store.transaction.oncomplete = () => (request.result.close(), resolve(before.result.raw));
            store.transaction.onerror = () => reject(store.transaction.error);
          };
        }),
      { db: SAVE_DB, journal: JOURNAL },
    );
    await page.goto(origin + GAME + "index.html");
    await resume(page);
    const saved = await exportState(page);
    assert.equal(saved.seed, "TL-OFFLINE-REAL");
    assert.equal(saved.year, decodeSave(previous).state.year, "a damaged save falls back to the one before it");
    // A wrong text changes nothing and says so.
    await importText(page, '{"bad":"save"}');
    await page.locator("#dialog-notice").waitFor();
    await page.locator("#dialog").press("Escape");
    assert.equal((await exportState(page)).year, saved.year);
    await layout(page, "offline: back online");
    await shot("offline");
    // The pictures are drawn on the device, so they need no network either.
    await context.setOffline(true);
    await importText(page, encodeSave(runCampaign("TL-FILM-2", { policy: "council" }).state));
    await page.locator('#dialog [data-action="share"]').click();
    await page.locator("#dialog.sharing .picture img").waitFor();
    await page.locator('#dialog [data-kind="film"]').click();
    await page.locator('#dialog.sharing .picture img[height="600"]').waitFor({ timeout: 90000 });
    results.push({ label: "offline, saves and recovery", passed: true });
    await context.close();
  }

  /* ---- scenes: short, over a screen that is already final, and never in the way ---- */
  {
    // A strong house with an old ruler, able to win a march and to call the Kurultai.
    const stage = () => {
      const s = createGame({ seed: "TL-SCENES-2", difficulty: "easy", founder: "akinci" });
      s.pending = [];
      Object.assign(s.houses[PLAYER], { gold: 4000, men: 4000, prestige: 300 });
      for (const il of s.ils) if (!il.owner) Object.assign(il, { owner: PLAYER, order: 95 });
      return s;
    };
    // The last decision of a year ends in a death while somebody is still idle at home.
    const fever = () => {
      for (let n = 0; n < 60; n++) {
        const s = createGame({ seed: `TL-FEVER-${n}`, difficulty: "easy" });
        for (let step = 0; step < 400 && !s.result; step++) {
          const [next, more] = s.pending;
          if (next?.id === "hasta_cocuk" && !more) {
            const after = structuredClone(s);
            dispatch(after, { type: "choose", option: "hekim" });
            if (after.people[next.ctx.a].died && nextChore(after)) return s;
          }
          dispatch(s, next ? { type: "choose", option: optionsOf(s, next).find((o) => o.ok).id } : { type: "endYear" });
        }
      }
      return assert.fail("no such moment in sixty campaigns");
    };
    const watch = () =>
      page.evaluate(() => {
        const map = window.hanedanianMap,
          draw = map.drawStatic;
        window.scene = { full: 0, moved: new Set() };
        map.drawStatic = function (...sheet) {
          window.scene.full++;
          return draw.apply(this, sheet);
        };
        const look = () => {
          for (const a of document.getAnimations()) for (const frame of a.effect.getKeyframes()) for (const name of Object.keys(frame)) window.scene.moved.add(name);
          window.scene.raf = requestAnimationFrame(look);
        };
        look();
      });
    const seen = () => page.evaluate(() => ({ full: window.scene.full, moved: [...window.scene.moved].filter((n) => !["offset", "easing", "composite", "computedOffset", "transform", "opacity", "visibility"].includes(n)) }));
    const running = () => page.evaluate(() => ({ scenes: document.getAnimations().filter((a) => a.playState === "running" && a.effect.getComputedTiming().iterations !== Infinity && a.effect.getComputedTiming().duration > 20).length + document.querySelector("#motion").children.length, map: !!(window.hanedanianMap.next || window.hanedanianMap.change || window.hanedanianMap.ballot || window.hanedanianMap.marches.length), waiting: document.body.classList.contains("turning") }));
    for (const still of [false, true]) {
      const context = await open({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: still ? "reduce" : "no-preference" });
      const load = async (state) => {
        await page.goto(origin + GAME + "index.html");
        await ready(page);
        await importText(page, encodeSave(state));
        await drawn(page);
        await page.waitForTimeout(300);
        await watch();
      };
      /** A touch on the open sea, far from every button. */
      const touch = () => page.touchscreen.tap(12, 420);
      const over = async (what, windowOpens) => {
        if (still) {
          assert.deepEqual(await running(), { scenes: 0, map: false, waiting: false }, `${what}: something moves although motion is reduced`);
          assert.equal(await page.locator("#dialog").evaluate((n) => n.open), windowOpens, `${what}: the window opens at once`);
          return;
        }
        assert.ok((await running()).waiting, `${what}: no scene`);
        await page.waitForTimeout(260);
        assert.ok((await running()).scenes + (await running()).map > 0, `${what}: nothing moves`);
        const cost = await seen();
        assert.deepEqual(cost.moved, [], `${what}: moves something a slow phone cannot keep up with`);
        assert.ok(cost.full <= 3, `${what}: the whole country is painted ${cost.full} times`);
        await touch();
        assert.deepEqual(await running(), { scenes: 0, map: false, waiting: false }, `${what}: a touch does not end the scene`);
        assert.equal(await page.locator("#dialog").evaluate((n) => n.open), windowOpens, `${what}: the waiting window`);
      };

      // A march, and the colour that runs over the province it wins.
      await load(stage());
      await page.locator('#hand [data-action="person"]').first().click();
      await page.locator('#panel [data-action="job"][data-job="war"]').click();
      const goal = await page.evaluate(() => [...window.hanedanianMap.view.tags].map(([id, tag]) => [id, Number(tag.text.replace(/\D/g, ""))]).sort((a, b) => b[1] - a[1])[0][0]),
        lord = (id) => page.evaluate((n) => window.hanedanianMap.view.ils[n].owner, id);
      await page.evaluate((id) => window.hanedanianMap.onSelect(id), goal);
      const foe = await lord(goal);
      await page.waitForTimeout(500);
      await page.evaluate(() => (window.scene.full = 0));
      await page.locator('#dialog [data-action="confirm"]').click();
      if (!still) assert.equal(await lord(goal), foe, "the old borders stand while the host is on the road");
      await over("march", true);
      assert.equal(await lord(goal), PLAYER, "the province is ours");
      if (!still) await shot("scene-march");

      // The old ruler dies: a card fades, the crown changes heads, then the window of the new ruler.
      const old = stage();
      old.people[old.houses[PLAYER].ruler].born = old.year - 118;
      await load(old);
      const before = await page.locator("#hand .card").first().getAttribute("data-id");
      await page.locator("#end-year").click();
      if (!still) {
        await page.locator("#motion .ghost").waitFor({ state: "attached" });
        await page.locator("#motion .flying").waitFor({ state: "attached" });
        await page.waitForTimeout(140);
        await shot("scene-crown");
      }
      assert.notEqual(await page.locator("#hand .card").first().getAttribute("data-id"), before, "the hand already shows the new ruler");
      await over("succession", true);

      // The Kurultai: every vote travels to the tent.
      await load(stage());
      await page.locator('#topbar [data-action="draft"][data-type="call"]').click();
      await page.locator('#dialog [data-action="confirm"]').click();
      if (!still) {
        const tokens = await page.evaluate(() => window.hanedanianMap.ballot.row.reduce((n, token) => n + token.n, 0));
        assert.ok(tokens >= 28, `${tokens} votes travel`);
      }
      await over("Kurultai", false);

      // A window that waits for a scene is answered too: settle() must not walk past it.
      await load(fever());
      const date = () => page.locator("#topbar .date b").innerText().then(parseFloat),
        then = await date();
      await settle(page);
      await page.locator('[data-action="chores"]').click();
      await page.locator("#end-year").click();
      assert.equal(await date(), then + 1, "the year ends after a death");
      if (!still) {
        // Nobody waits: three years follow one another as fast as a finger taps.
        const quiet = createGame({ seed: "TL-FAST", difficulty: "easy" });
        await load(quiet);
        await settle(page);
        const box = await page.locator("#end-year").boundingBox(),
          years = () => page.locator("#topbar .date b").innerText().then(parseFloat),
          open = () => page.locator("#dialog").evaluate((n) => n.open),
          first = await years();
        for (let i = 0; i < 12 && (await years()) < first + 3; i++) {
          if (await open()) await settle(page);
          const was = await years();
          await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
          // Either the year went by or a window that was due is open now; the finger pressed nothing in it.
          if (!(await open())) assert.equal(await years(), was + 1, "a tap was swallowed by a scene");
        }
        assert.ok((await years()) >= first + 3);
      }
      results.push({ label: still ? "reduced motion: no scenes" : "scenes", passed: true });
      await context.close();
    }
  }

  /* ---- a finished century still opens, and its ending can be read ---- */
  {
    const context = await open({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    await importText(page, encodeSave(runCampaign("TL-ENDING", { policy: "council" }).state));
    await page.locator("#dialog.finale").waitFor();
    await check("ending", true);
    await shot("ending");
    await page.locator('#dialog [data-action="board"][data-board="saga"]').click();
    await page.locator("#board .chapter").first().waitFor();
    await check("saga of a century", true);
    results.push({ label: "ending", passed: true });
    await context.close();
  }

  /* ---- the pictures of a finished campaign: drawn and loaded only when somebody asks ---- */
  {
    const made = async () => {
      await page.locator("#dialog.sharing .picture img").waitFor({ timeout: 90000 });
      return page.evaluate(async () => {
        const img = document.querySelector("#dialog .picture img");
        await img.decode();
        const bytes = new Uint8Array(await (await fetch(img.src)).arrayBuffer());
        let text = "";
        for (let i = 0; i < bytes.length; i += 8192) text += String.fromCharCode(...bytes.subarray(i, i + 8192));
        return { size: [img.naturalWidth, img.naturalHeight], data: btoa(text) };
      });
    };
    const isCard = ({ size, data }, name) => {
      const bytes = Buffer.from(data, "base64");
      writeFileSync(`${out}/card-${name}.png`, bytes);
      assert.deepEqual(size, [1080, 1350]);
      assert.equal(bytes.subarray(1, 4).toString(), "PNG");
      assert.ok(bytes.length < 3e6, `${bytes.length} bytes`);
    };
    /** Read by the browser's own decoder: every year, then the end, over and over. */
    const isFilm = async ({ size, data }, name, state) => {
      const bytes = Buffer.from(data, "base64");
      writeFileSync(`${out}/film-${name}.gif`, bytes);
      assert.equal(bytes.subarray(0, 6).toString(), "GIF89a");
      assert.ok(bytes.length <= 2e6, `the film weighs ${bytes.length} bytes`);
      assert.equal(size[0] / size[1], 0.8);
      const track = await page.evaluate(async (text) => {
        const decoder = new ImageDecoder({ type: "image/gif", data: Uint8Array.from(atob(text), (c) => c.charCodeAt(0)) });
        await decoder.tracks.ready;
        await decoder.completed;
        const { frameCount, repetitionCount } = decoder.tracks.selectedTrack;
        const seen = [],
          sheet = new OffscreenCanvas(48, 60),
          pen = sheet.getContext("2d", { willReadFrequently: true });
        let time = 0;
        for (let i = 0; i < frameCount; i++) {
          const { image } = await decoder.decode({ frameIndex: i });
          time += image.duration / 1000;
          pen.drawImage(image, 0, 0, 48, 60);
          // The country in the middle of the picture.
          seen.push(Array.from(pen.getImageData(0, 6, 48, 40).data).join());
          image.close();
        }
        return { frameCount, loops: repetitionCount === Infinity, time, maps: new Set(seen).size };
      }, data);
      assert.equal(track.frameCount, state.history.filter((h) => h.o && h.y <= state.result.year).length + 1, "a picture for every year and one for the end");
      assert.ok(track.loops);
      assert.ok(track.time > 8000 && track.time < 32000, `${track.time} ms`);
      assert.ok(track.maps > track.frameCount / 5, `the map changes only ${track.maps} times`);
    };
    const finished = async (options, state) => {
      const context = await open(options),
        asked = [];
      page.on("request", (r) => asked.push(new URL(r.url(), origin).pathname.split("/").pop()));
      await importText(page, encodeSave(state));
      await page.locator("#dialog.finale").waitFor();
      assert.ok(!asked.some((name) => /share\.js|gifenc/.test(name)), "nothing is loaded before somebody asks");
      return { context, asked };
    };
    const won = runCampaign("TL-FILM-1", { policy: "council" }).state,
      lost = runCampaign("TL-FILM-3", { policy: "human" }).state;
    assert.deepEqual([won.result.type, lost.result.type], ["win", "loss"]);

    // On a phone: the share menu.
    {
      const { context, asked } = await finished({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, acceptDownloads: true }, won);
      await page.evaluate(() => {
        window.sent = [];
        navigator.canShare = ({ files }) => files.length === 1 && files[0] instanceof File;
        navigator.share = async ({ files, title, text }) => {
          if (window.refuse) throw new DOMException("no", window.refuse);
          window.sent.push({ name: files[0].name, type: files[0].type, size: files[0].size, title, text });
        };
      });
      await page.locator('#dialog [data-action="share"]').click();
      isCard(await made(), "win");
      await check("card", true);
      await shot("share-card");
      assert.ok(!asked.some((name) => name.includes("gifenc")), "the card needs no encoder");
      assert.equal(await page.locator("#dialog .dialog-foot .primary").getAttribute("data-action"), "share-send", "on a phone the share menu comes first");
      await page.locator('#dialog [data-action="share-send"]').click();
      // Left in the middle, the film is given up; asked for again, it is made.
      await page.locator('#dialog [data-kind="film"]').click();
      await page.locator("#share-progress").waitFor();
      await shot("share-making");
      await page.locator("#dialog-close").click();
      await page.locator("#dialog.finale").waitFor();
      await page.locator('#dialog [data-action="share"]').click();
      await page.locator('#dialog [data-kind="film"]').click();
      await isFilm(await made(), "win", won);
      await check("film", true);
      await shot("share-film");
      assert.equal(asked.filter((name) => name.includes("gifenc")).length, 1);
      await page.locator('#dialog [data-action="share-send"]').click();
      const sent = await page.evaluate(() => window.sent);
      assert.deepEqual(sent.map((f) => [f.name, f.type]), [["hanedanian-yazhan-kart.png", "image/png"], ["hanedanian-yazhan-100-yil.gif", "image/gif"]]);
      for (const f of sent) assert.ok(f.size > 1e5 && f.text.includes("/oyna/hanedanian") && f.text.includes("TL-FILM-1"), f.text);
      // Closing the menu is an answer; a menu that refuses the file is not.
      let saved = 0;
      page.on("download", () => saved++);
      await page.evaluate(() => (window.refuse = "AbortError"));
      await page.locator('#dialog [data-action="share-send"]').click();
      await page.waitForTimeout(300);
      assert.equal(saved, 0);
      await page.evaluate(() => (window.refuse = "NotAllowedError"));
      const [file] = await Promise.all([page.waitForEvent("download"), page.locator('#dialog [data-action="share-send"]').click()]);
      assert.equal(file.suggestedFilename(), "hanedanian-yazhan-100-yil.gif");
      results.push({ label: "pictures on a phone", passed: true });
      await context.close();
    }

    // At a desk: a file.
    {
      const { context } = await finished({ viewport: { width: 1280, height: 800 }, acceptDownloads: true }, lost);
      await page.locator('#dialog [data-action="share"]').click();
      const card = await made();
      isCard(card, "loss");
      await check("card at a desk", false);
      assert.equal(await page.locator('#dialog [data-action="share-send"]').count(), 0, "no share menu, no button for it");
      const save = async () => {
        const [file] = await Promise.all([page.waitForEvent("download"), page.locator('#dialog [data-action="share-save"]').click()]);
        return [file.suggestedFilename(), readFileSync(await file.path()).toString("base64")];
      };
      assert.deepEqual(await save(), ["hanedanian-yazhan-kart.png", card.data]);
      await page.locator('#dialog [data-kind="film"]').click();
      const film = await made();
      await isFilm(film, "loss", lost);
      assert.deepEqual(await save(), ["hanedanian-yazhan-100-yil.gif", film.data]);
      // The words on the pictures follow the language.
      await page.evaluate(() => {
        localStorage.setItem("tariklab.language", "en");
        window.dispatchEvent(new CustomEvent("tlab-language"));
      });
      assert.equal(await page.locator("#dialog-title").innerText(), "Share your story");
      const english = await made();
      assert.notEqual(english.data, film.data, "the film speaks the new language");
      await isFilm(english, "loss-en", lost);
      results.push({ label: "pictures at a desk", passed: true });
      await context.close();
    }

    // A campaign that ended before the years were on record has a card and says why there is no film.
    {
      const old = JSON.parse(JSON.stringify(won));
      for (const row of old.history) {
        delete row.o;
        delete row.r;
      }
      const { context, asked } = await finished({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }, old);
      await page.locator('#dialog [data-action="share"]').click();
      isCard(await made(), "older");
      await page.locator('#dialog [data-kind="film"]').click();
      await page.locator("#dialog .picture > p:only-child").waitFor();
      assert.ok(await page.locator('#dialog [data-action="share-save"]').isDisabled());
      assert.ok(!asked.some((name) => name.includes("gifenc")));
      results.push({ label: "pictures of an older save", passed: true });
      await context.close();
    }
  }

  /* ---- a long sitting ---- */
  const soak = Number(process.env.HANEDANIAN_SOAK_MS || 0);
  if (soak > 0) {
    const context = await open({ viewport: { width: 360, height: 800 }, isMobile: true, hasTouch: true });
    const started = Date.now();
    let houses = 0,
      years = 0;
    while (Date.now() - started < soak) {
      if (houses) {
        await page.goto(origin + GAME + "index.html");
        await ready(page);
      }
      await startHouse(page, { seed: `TL-SOAK-${houses++}`, difficulty: ["easy", "normal", "hard"][houses % 3] });
      for (let i = 0; i < 100 && Date.now() - started < soak; i++) {
        await settle(page);
        if (await page.locator('[data-action="chores"]').isVisible()) await page.locator('[data-action="chores"]').click();
        await page.locator("#end-year").click();
        await page.waitForFunction(() => !document.body.classList.contains("turning"));
        years++;
        if (years % 12 === 0) {
          await settle(page);
          await placeOf(page, years % 42);
          results.push(await layout(page, `soak year ${years}`));
          await page.reload();
          await resume(page);
        }
        if (await page.locator("#dialog.finale").isVisible()) break;
      }
    }
    await shot("soak");
    results.push({ label: "soak", ms: Date.now() - started, houses, years });
    assert.ok(years > soak / 20000, "years keep passing");
    await context.close();
  }
  assert.deepEqual(errors, [], "no errors in the page or its console");
} catch (error) {
  if (page && !page.isClosed()) {
    await page.screenshot({ path: `${out}/failure.png` }).catch(() => {});
    writeFileSync(`${out}/failure.txt`, `${error.stack}\n${await page.locator("body").innerText().catch(() => "")}`);
  }
  throw error;
} finally {
  writeFileSync(`${out}/results.json`, JSON.stringify({ results, errors }, null, 2));
  await browser?.close();
  server?.kill("SIGTERM");
}
console.log(JSON.stringify({ checks: results.length, errors }));
