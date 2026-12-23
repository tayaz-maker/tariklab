// Bounded Racon map acceptance: real actions, actual WebGL loss, six viewports/modes
// for the plain map, then the living block (3D) on a desktop and a phone.
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { readFile, mkdir, writeFile } from "node:fs/promises";
import { resolve, extname, sep } from "node:path";
import { chromium } from "playwright";
import { loadGame } from "./racon-harness.mjs";
import { checkedOutputPath } from "./browser-guard.mjs";
const args = process.argv.slice(2),
  arg = (key, fallback) => (args.includes(key) ? args[args.indexOf(key) + 1] : fallback);
const root = resolve(arg("--serve", "public")),
  label = arg("--label", "source"),
  only = arg("--only", "");
const proofRoot = resolve(process.env.RUNNER_TEMP || "/workspace", "screenshots"),
  out = checkedOutputPath(resolve(proofRoot, "racon", label), [proofRoot], "proof");
await mkdir(out, { recursive: true });
const types = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".mjs": "text/javascript",
  ".css": "text/css",
  ".json": "application/json",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
};
const server = createServer(async (req, res) => {
  try {
    const pathname = decodeURIComponent(new URL(req.url, "http://localhost").pathname),
      file = resolve(root, `.${pathname.endsWith("/") ? pathname + "index.html" : pathname}`);
    if (!file.startsWith(root + sep)) {
      res.writeHead(403).end();
      return;
    }
    res
      .writeHead(200, {
        "content-type": types[extname(file)] || "application/octet-stream",
        "cache-control": "no-store",
      })
      .end(await readFile(file));
  } catch {
    res.writeHead(404).end();
  }
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const origin = `http://127.0.0.1:${server.address().port}`;
const h = loadGame();
h.ev(
  'blank("Avlu");enterPlay();S.seed=4242;S.kasa=50000;S.cleanKasa=50000;S.dirtyKasa=0;S.screen="harita";S.stage="kabadayi";S.day=7;S.streets[1].sahip="sen";writeSave();',
);
const fixture = JSON.parse(h.localStorage.getItem("tariklab::racon:1"));
const results = [],
  errors = [];
let browser, page;
const saved = async () =>
  JSON.parse(await page.evaluate(() => localStorage.getItem("tariklab::racon:1")));
const go = async () => {
  await page.locator("#btn-devam").click();
  await page.locator(".rm-node").first().waitFor();
};
// Only the map's own surface counts: the page also carries small decorative canvases.
const PLAIN = ".rm-gpu canvas",
  LIVING = "canvas.mh-tuval";
const nav = async (id) => {
  const b = page.locator(`[data-act="nav"][data-id="${id}"]`).first();
  if (!(await b.isVisible())) await page.locator('[data-act="navdetay"]').click();
  await b.click();
};
/** How the player wants to see the block; the game itself decides when nothing is stored. */
const view = (kip) => [
  (kip) => {
    if (!localStorage.getItem("tariklab::racon:gorunum"))
      localStorage.setItem("tariklab::racon:gorunum", JSON.stringify({ kip }));
  },
  kip,
];
async function layout(scenario, phase) {
  const m = await page.evaluate(() => {
    const stage = document.querySelector("#stage"),
      root = document.querySelector(".rm-surface");
    return {
      width: innerWidth,
      scroll: document.documentElement.scrollWidth,
      stageWidth: stage.clientWidth,
      stageScroll: stage.scrollWidth,
      nodes: document.querySelectorAll(".rm-node").length,
      canvas: document.querySelectorAll(".rm-gpu canvas, canvas.mh-tuval").length,
      renderer: root?.dataset.renderer,
      renderMs: Number(root?.dataset.renderMs) || 0,
      small: [...document.querySelectorAll(".rm-node")].filter(
        (n) => n.getBoundingClientRect().height < 44,
      ).length,
      clipped: [...document.querySelectorAll(".rm-node")].filter(
        (n) => n.scrollHeight > n.clientHeight + 1 || n.scrollWidth > n.clientWidth + 1,
      ).length,
    };
  });
  assert.ok(m.scroll <= m.width + 1, JSON.stringify(m));
  assert.ok(m.stageScroll <= m.stageWidth + 1, JSON.stringify(m));
  assert.equal(m.small, 0);
  assert.equal(m.clipped, 0, JSON.stringify(m));
  assert.ok(m.canvas <= 1);
  results.push({ scenario, phase, ...m });
}
try {
  browser = await chromium.launch({
    headless: true,
    executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH || undefined,
    args: ["--no-sandbox"],
  });
  for (const width of [1440, 390, 320])
    for (const mode of ["pixi", "svg"]) {
      const scenario = `${mode}-${width}`;
      if (only && only !== scenario) continue;
      const ctx = await browser.newContext({
        viewport: { width, height: width === 1440 ? 960 : 844 },
        deviceScaleFactor: 1,
        isMobile: width < 500,
        hasTouch: width < 500,
      });
      await ctx.addInitScript(
        ({ fixture, mode }) => {
          if (!localStorage.getItem("racon-test-initialized")) {
            localStorage.setItem("tariklab::racon:1", JSON.stringify(fixture));
            localStorage.setItem("tariklab::racon:active", "1");
            localStorage.setItem("racon-test-initialized", "1");
          }
          if (mode === "svg") {
            const get = HTMLCanvasElement.prototype.getContext;
            HTMLCanvasElement.prototype.getContext = function (type, ...args) {
              return /webgl/.test(type) ? null : get.call(this, type, ...args);
            };
          }
        },
        { fixture, mode },
      );
      await ctx.addInitScript(...view("sade"));
      page = await ctx.newPage();
      page.setDefaultTimeout(12000);
      page.on("pageerror", (e) => errors.push({ scenario, error: String(e) }));
      page.on("console", (m) => {
        if (m.type() === "error") errors.push({ scenario, error: m.text() });
      });
      const start = performance.now();
      await page.goto(`${origin}/games/racon/index.html`);
      assert.equal(await page.locator(PLAIN).count(), 0, "menu does not eagerly load Pixi");
      await go();
      await page.waitForFunction(
        (mode) => document.querySelector(".rm-surface")?.dataset.renderer === mode,
        mode,
      );
      results.push({ scenario, phase: "startup", ms: performance.now() - start });
      await layout(scenario, "open");
      for (const layer of ["trust", "risk", "resource", "favor", "control"])
        await page.locator(`[data-act="rm-layer"][data-id="${layer}"]`).click();
      await page.locator('.rm-node[data-id="st_aksem"]').focus();
      await page.keyboard.press("Enter");
      assert.equal(await page.evaluate(() => document.activeElement?.dataset.id), "st_aksem");
      await page.locator('[data-act="ag-sec"][data-kind="cekil"]').click();
      await page.locator('[data-act="ag-target"][data-id="st_fevzi"]').click();
      const before = await saved();
      await page.locator('[data-act="ag"][data-kind="cekil"]').click();
      const after = await saved();
      assert.equal(after.kasa, before.kasa - 250);
      assert.equal(after.ag.flow.queue.length, 1);
      assert.equal(after.ag.flow.queue[0].left, 2);
      assert.equal(after.ag.flow.queue[0].focus, true);
      assert.equal(after.streets.find((s) => s.id === "st_aksem").sahip, "bos");
      await layout(scenario, "focused-decision");
      await page.locator('.rm-node[data-id="st_fevzi"]').click();
      await page.locator('[data-act="ag-sec"][data-kind="yatirim"]').click();
      await page.locator('[data-act="ag-target"][data-id="st_fener"]').click();
      await page.locator("#stage").evaluate((el) => (el.scrollTop = 0));
      await page.screenshot({ path: `${out}/${scenario}-map.png` });
      await page.locator(".ag-plan").scrollIntoViewIfNeeded();
      await page.screenshot({ path: `${out}/${scenario}-decision.png` });
      await page.locator('[data-act="ag"][data-kind="yatirim"]').click();
      const checkpoint = await saved();
      await page.reload();
      await go();
      assert.deepEqual(
        (await saved()).ag,
        checkpoint.ag,
        "orders, direction, queue and log round-trip",
      );
      await page.locator("#btn-ilerlet").click();
      const stepped = await saved();
      assert.equal(stepped.week, checkpoint.week + 1);
      assert.equal(stepped.ag.flow.queue[0].left, 1);
      await layout(scenario, "weekly-step");
      await page.setViewportSize({ width: 720, height: 390 });
      await layout(scenario, "landscape");
      await page.setViewportSize({ width, height: width === 1440 ? 960 : 844 });
      await nav("kasa");
      assert.equal(await page.locator(PLAIN).count(), 0, "screen exit cleans up");
      await nav("harita");
      if (mode === "pixi") {
        await page.waitForFunction(
          () => document.querySelector(".rm-surface")?.dataset.renderer === "pixi",
        );
        await page.evaluate(
          () =>
            new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
        );
        const idle = await page.locator(".rm-surface").getAttribute("data-paints");
        await page.waitForTimeout(250);
        assert.equal(
          await page.locator(".rm-surface").getAttribute("data-paints"),
          idle,
          "no idle ticker",
        );
        assert.equal(
          await page.evaluate(() => {
            const c = document.querySelector(".rm-gpu canvas"),
              gl = c.getContext("webgl2") || c.getContext("webgl"),
              ext = gl.getExtension("WEBGL_lose_context");
            if (!ext) return false;
            ext.loseContext();
            return true;
          }),
          true,
        );
        await page.waitForFunction(
          () => document.querySelector(".rm-surface")?.dataset.renderer === "svg",
        );
        assert.equal(await page.locator(PLAIN).count(), 0);
        await layout(scenario, "actual-context-loss");
      }
      if (mode === "svg") {
        // asking for the living block on a device without WebGL must leave the plain map standing
        await page.locator('[data-act="rm-light"]').click();
        await page.locator(".rm-node").first().waitFor();
        assert.equal(await page.locator(LIVING).count(), 0);
        await layout(scenario, "no-webgl-stays-plain");
      }
      const current = (await saved()).ag;
      await page.locator('.top [data-act="menu"]').click();
      assert.equal(await page.locator(PLAIN).count(), 0);
      await go();
      assert.deepEqual((await saved()).ag, current);
      await page.evaluate(() => window.dispatchEvent(new PageTransitionEvent("pagehide")));
      assert.equal(await page.locator(PLAIN).count(), 0);
      await page.evaluate(() =>
        window.dispatchEvent(new PageTransitionEvent("pageshow", { persisted: true })),
      );
      await layout(scenario, "bfcache");
      await page.locator("#stage").evaluate((el) => (el.scrollTop = 0));
      await page.screenshot({ path: `${out}/${scenario}-final.png` });
      await ctx.close();
    }
  for (const width of [1440, 390]) {
    const scenario = `living-${width}`;
    if (only && only !== scenario) continue;
    const ctx = await browser.newContext({
      viewport: { width, height: width === 1440 ? 900 : 844 },
      deviceScaleFactor: 1,
      isMobile: width < 500,
      hasTouch: width < 500,
    });
    await ctx.addInitScript((fixture) => {
      if (localStorage.getItem("racon-test-initialized")) return;
      localStorage.setItem("tariklab::racon:1", JSON.stringify(fixture));
      localStorage.setItem("tariklab::racon:active", "1");
      localStorage.setItem("racon-test-initialized", "1");
    }, fixture);
    await ctx.addInitScript(...view("canli"));
    page = await ctx.newPage();
    page.setDefaultTimeout(40000); // software WebGL draws a frame in a second or so
    page.on("pageerror", (e) => errors.push({ scenario, error: String(e) }));
    page.on("console", (m) => {
      if (m.type() === "error") errors.push({ scenario, error: m.text() });
    });
    const ready = () => page.waitForFunction(() => document.querySelector("#mahalle")?.dataset.hazir === "1");
    const wide = async (phase) => {
      const m = await page.evaluate(() => {
        const stage = document.querySelector("#stage");
        return {
          kip: document.querySelector("#app").dataset.kip,
          scroll: document.documentElement.scrollWidth - innerWidth,
          stageScroll: stage.scrollWidth - stage.clientWidth,
          canvas: document.querySelectorAll("canvas.mh-tuval").length,
          plates: [...document.querySelectorAll(".rm-node")].map((n) => {
            const r = n.getBoundingClientRect();
            return [Math.round(r.width), Math.round(r.height)];
          }),
        };
      });
      assert.ok(m.scroll <= 1 && m.stageScroll <= 1, JSON.stringify(m));
      assert.equal(m.canvas, 1, "one living surface behind every screen");
      results.push({ scenario, phase, ...m });
      return m;
    };
    const start = performance.now();
    await page.goto(`${origin}/games/racon/index.html`);
    await ready();
    results.push({ scenario, phase: "startup", ms: performance.now() - start });
    assert.equal((await wide("menu")).kip, "menu");
    await page.locator("#btn-devam").click();
    await page.waitForFunction(() => document.querySelectorAll("#mahalle .rm-node").length === 6);
    const open = await wide("open");
    assert.equal(open.kip, "harita");
    assert.ok(open.plates.every(([w, h]) => w >= 44 && h >= 44), JSON.stringify(open.plates));
    assert.equal(await page.locator(".rm-surface").getAttribute("data-renderer"), "3b");
    if (width === 1440) {
      // the title and its line of help stay readable: plates step aside, also when the block is turned
      for (const turn of ["", "sag", "sol", "sol"]) {
        if (turn) await page.locator(`[data-act="mh-kamera"][data-id="${turn}"]`).click();
        await page.waitForTimeout(700);
        const title = await page.evaluate(() => {
          const range = document.createRange();
          const lines = [...document.querySelectorAll("#stage .harita-bas > *")].map((e) => {
            range.selectNodeContents(e);
            return range.getBoundingClientRect();
          });
          const hides = (n) => {
            const r = n.getBoundingClientRect();
            return lines.some(
              (t) => r.left < t.right && r.right > t.left && r.top < t.bottom && r.bottom > t.top,
            );
          };
          return {
            lines: lines.length,
            covered: [...document.querySelectorAll("#mahalle .rm-node")].filter(hides).map((n) => n.dataset.id),
          };
        });
        assert.deepEqual(title, { lines: 2, covered: [] });
      }
    }
    // a real pointer reaches the block under the page: a plate opens its file, the ground can be
    // dragged, and the buttons on the panels stay on top
    const plates = () =>
      page.locator("#mahalle .rm-node").evaluateAll((list) =>
        list.map((n) => {
          const r = n.getBoundingClientRect();
          return Math.round(r.left) + Math.round(r.top) * 10000;
        }),
      );
    const plate = page.locator('.rm-node[data-id="st_fener"]');
    if (width < 500) await plate.tap();
    else await plate.click();
    await page.locator("#ag-h", { hasText: "Son Kepenk" }).waitFor();
    await page.waitForTimeout(700);
    const still = await plates();
    const ground = await page.evaluate(() => {
      for (let y = 120; y < innerHeight - 60; y += 12)
        for (let x = 40; x < innerWidth - 40; x += 12) {
          const free = [0, 40, 80].every(
            (d) => document.elementFromPoint(x + d, y)?.className === "mh-tuval",
          );
          if (free) return { x, y };
        }
      return null;
    });
    assert.ok(ground, "some ground of the block is free to touch");
    await page.mouse.move(ground.x, ground.y);
    await page.mouse.down();
    await page.mouse.move(ground.x + 30, ground.y, { steps: 3 });
    await page.mouse.move(ground.x + 80, ground.y, { steps: 5 });
    await page.mouse.up();
    await page.waitForTimeout(700);
    assert.notDeepEqual(await plates(), still, "dragging the ground turns the block");
    await page.locator('[data-act="rm-layer"][data-id="trust"]').click();
    await page.locator('[data-act="ag-sec"][data-kind="yatirim"]').click();
    // a plate is an ordinary button: keyboard, focus and the street file work as on the plain map
    await page.locator('.rm-node[data-id="st_aksem"]').focus();
    await page.keyboard.press("Enter");
    await page.locator("#ag-h", { hasText: "Bakır Eşik" }).waitFor();
    assert.equal(await page.evaluate(() => document.activeElement?.dataset.id), "st_aksem");
    for (const layer of ["trust", "risk", "resource", "favor", "control"])
      await page.locator(`[data-act="rm-layer"][data-id="${layer}"]`).evaluate((b) => b.click());
    const before = await saved();
    await page.locator('[data-act="ag-sec"][data-kind="yatirim"]').evaluate((b) => b.click());
    await page.locator('[data-act="ag"][data-kind="yatirim"]').evaluate((b) => b.click());
    const after = await saved();
    assert.ok(after.kasa < before.kasa && after.ag.orders.length === 1, "the decision is taken from the living map");
    await page.screenshot({ path: `${out}/${scenario}-map.png` });
    await nav("kasa");
    assert.equal((await wide("behind-a-screen")).kip, "bant");
    await page.screenshot({ path: `${out}/${scenario}-band.png` });
    // people on the street may talk, but a bubble covers neither the header, nor the title, nor a street plate
    let spoken = 0;
    for (const id of width === 1440 ? ["olaylar", "hayat", "harita"] : ["olaylar", "adamlar", "hayat"]) {
      await nav(id);
      await page
        .waitForFunction(() => document.querySelector(".mh-agiz").style.display !== "none", null, { timeout: 15000 })
        .catch(() => {});
      const talk = await page.evaluate(async () => {
        // the title slides in when a screen opens; it is measured where it comes to rest
        await Promise.all([...document.querySelectorAll("#stage h1")].flatMap((e) => e.getAnimations()).map((a) => a.finished));
        document.querySelectorAll(".cl-pulse,.cl-band").forEach((e) => e.remove());
        window.TarikCanlilik.talkNow();
        const bubble = document.querySelector(".cl-bubble");
        if (!bubble) return null;
        bubble.style.animation = "none";
        const range = document.createRange(),
          r = bubble.getBoundingClientRect();
        const words = [...document.querySelectorAll("#stage :is(.ust,.harita-bas) > *")].map((e) => {
          range.selectNodeContents(e);
          return range.getBoundingClientRect();
        });
        const parts = [...document.querySelectorAll(".top :is(.ust-dugme,.brand,.meta > *,.btn),#mahalle .rm-node")].map((e) =>
          e.getBoundingClientRect(),
        );
        return {
          inside: r.left >= 0 && r.right <= innerWidth,
          covered: [...words, ...parts].filter(
            (t) => t.width && r.left < t.right && r.right > t.left && r.top < t.bottom && r.bottom > t.top,
          ).length,
        };
      });
      if (!talk) continue;
      spoken += 1;
      assert.deepEqual(talk, { inside: true, covered: 0 }, `${scenario}: bubble on ${id}`);
    }
    assert.ok(spoken > 0, "somebody speaks on at least one screen");
    results.push({ scenario, phase: "speech", spoken });
    // losing the graphics card must never cost the player the map
    await nav("harita");
    await page.evaluate(() => {
      const gl = document.querySelector("canvas.mh-tuval").getContext("webgl2");
      gl.getExtension("WEBGL_lose_context").loseContext();
    });
    await page.locator("#rm-map-host .rm-node").first().waitFor();
    assert.equal(await page.locator(LIVING).count(), 0);
    await layout(scenario, "context-loss-falls-back");
    assert.deepEqual((await saved()).ag, after.ag);
    // the plain map is also a choice, and the choice stays
    await page.reload();
    await ready();
    await page.locator("#btn-devam").click();
    await page.waitForFunction(() => document.querySelectorAll("#mahalle .rm-node").length === 6);
    await page.locator('[data-act="rm-light"]').evaluate((b) => b.click());
    await page.locator("#rm-map-host .rm-node").first().waitFor();
    assert.equal(await page.locator(LIVING).count(), 0);
    await page.reload();
    await go();
    assert.equal(await page.locator(LIVING).count(), 0, "plain view is remembered");
    await layout(scenario, "plain-by-choice");
    await ctx.close();
  }
  if (!only) {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
    await ctx.addInitScript(...view("sade"));
    page = await ctx.newPage();
    page.setDefaultTimeout(12000);
    page.on("pageerror", (e) => errors.push({ scenario: "new-game", error: String(e) }));
    page.on("console", (m) => {
      if (m.type() === "error") errors.push({ scenario: "new-game", error: m.text() });
    });
    await page.goto(`${origin}/games/racon/index.html`);
    await page.locator('[data-go="nick"]').first().click();
    await page.locator("#lakap").fill("Kurgusal");
    await page.locator('[data-go="origin"]').click();
    await page.locator('[data-act="origin"][data-id="koy"]').click();
    for (let i = 0; i < 5 && (await page.locator("#menu-night").isVisible()); i++)
      await page.locator("#menu-night button").first().click();
    await nav("harita");
    await page.locator(".rm-node").first().waitFor();
    assert.equal((await saved()).kind, "racon_v1");
    await layout("new-game", "first-map");
    await page.locator('[data-act="rm-plan"]').click();
    assert.equal(
      await page.locator(".ag-panel").evaluate((el) => el === document.activeElement),
      true,
    );
    // Re-enter while a real optional import is still in flight, then leave immediately.
    const bidir = structuredClone(fixture);
    h.win.RaconAg.start(bidir, "st_fevzi", "koru");
    h.win.RaconAg.start(bidir, "st_aksem", "koru");
    h.win.RaconAg.weekly(bidir);
    await page.evaluate((s) => localStorage.setItem("tariklab::racon:1", JSON.stringify(s)), bidir);
    let vendorRequested = false;
    await page.route("**/vendor/pixi/*.mjs", async (route) => {
      vendorRequested = true;
      await new Promise((r) => setTimeout(r, 250));
      await route.continue();
    });
    await page.reload();
    const request = page.waitForRequest((r) => r.url().includes("/vendor/pixi/"));
    await go();
    await request;
    await nav("kasa");
    await page.waitForTimeout(350);
    assert.equal(vendorRequested, true);
    assert.equal(
      await page.locator(PLAIN).count(),
      0,
      "cancelled lazy renderer never leaves a canvas",
    );
    await page.unroute("**/vendor/pixi/*.mjs");
    await nav("harita");
    await page.waitForFunction(
      () => document.querySelector(".rm-surface")?.dataset.renderer === "pixi",
    );
    const arrows = await page.locator('[data-link="st_fevzi|st_aksem"] [data-flow-from]').count();
    assert.equal(arrows, 2, "opposite in-flight effects are both visible");
    await layout("late-init", "cancel-and-reopen");
    await ctx.close();
  }
  assert.deepEqual(errors, []);
} catch (e) {
  errors.push({ error: String(e) });
  if (page) await page.screenshot({ path: `${out}/failure.png`, fullPage: true }).catch(() => {});
  process.exitCode = 1;
} finally {
  await writeFile(`${out}/results.json`, JSON.stringify({ results, errors }, null, 2));
  await browser?.close();
  await new Promise((r) => server.close(r));
  console.log(JSON.stringify({ out, checks: results.length, errors }, null, 2));
}
