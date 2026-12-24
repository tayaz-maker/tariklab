// Apartman's 2D map in a real browser: plates, matters, dragging, zoom, the other screens, and how smooth it is on a
// processor slowed down six times. Run: node scripts/apartman-plan-browser.mjs (CHROMIUM=<path> for another browser)
import assert from "node:assert/strict";
import { chromium } from "playwright";
import { createStaticGameServer } from "./static-game-server.mjs";
import * as motor from "../public/games/apartman/motor.js";

const server = createStaticGameServer("public");
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const base = `http://127.0.0.1:${server.address().port}/games/apartman/index.html`;
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined });

function save(blok) {
  const s = motor.kur(motor.create("apartman"), { tohum: 7, bina: "Daramcık", blok });
  s.site = { ...s.site, blocks: blok, units: blok * 16 };
  s.week = 3;
  return s;
}
async function open(blok, { w = 1210, h = 756, lang = "tr", touch = false } = {}) {
  const context = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, hasTouch: touch, isMobile: touch });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.addInitScript(([s, l]) => {
    if (sessionStorage.getItem("ekildi")) return;
    sessionStorage.setItem("ekildi", "1");
    localStorage.setItem("tariklab.nextwave.apartman.slot1", s);
    localStorage.setItem("tariklab.apartman.map", '{"mode":"plan"}');
    localStorage.setItem("tariklab.language", l);
  }, [JSON.stringify(save(blok)), lang]);
  await page.goto(base);
  await page.click("#menu-continue");
  await page.waitForSelector(".plan-levha:not(.kayip) .plan-cip");
  await page.waitForTimeout(500);
  return { context, page, errors };
}
const kam = (page) => page.evaluate(() => {
  const r = document.querySelector(".plan-tasi").getBoundingClientRect();
  const p = document.querySelector(".plan").getBoundingClientRect();
  return { x: r.left - p.left, y: r.top - p.top, w: r.width };
});
/** Boxes of everything readable over the map; none may lie on another. */
const cakisma = (page) => page.evaluate(() => {
  const p = document.querySelector(".plan").getBoundingClientRect();
  const all = [...document.querySelectorAll(".plan-levha:not(.kayip), .estate-toolbar")].map((e) => [e.textContent.trim().slice(0, 24), e.getBoundingClientRect()]);
  const bad = [];
  all.forEach(([a, r], i) => {
    if (r.left < p.left - 1 || r.right > p.right + 1 || r.top < p.top - 1 || r.bottom > p.bottom + 1) bad.push(`${a} out`);
    for (const [b, q] of all.slice(0, i)) if (r.left < q.right - 1 && q.left < r.right - 1 && r.top < q.bottom - 1 && q.top < r.bottom - 1) bad.push(`${a} x ${b}`);
  });
  return bad;
});

try {
  for (const [blok, o] of [[2, {}], [4, { w: 1440, h: 900 }], [10, { w: 1440, h: 900 }], [2, { w: 390, h: 632, touch: true }], [10, { w: 390, h: 632, touch: true }], [2, { w: 320, h: 568, touch: true }], [4, { w: 844, h: 390, touch: true }]]) {
    for (const lang of blok === 2 ? ["tr", "en", "pl"] : ["tr"]) {
      const { context, page, errors } = await open(blok, { ...o, lang });
      assert.deepEqual(await cakisma(page), [], `${blok} blocks ${o.w || 1210} ${lang}`);
      assert.deepEqual(errors, []);
      await context.close();
    }
  }
  console.log("plates: nothing hidden on seven frames, three languages");

  const { page, errors } = await open(2);
  const box = await page.locator(".plan").boundingBox();
  const [mx, my] = [box.x + 390, box.y + 400];
  const a = await kam(page);
  await page.mouse.move(mx, my); await page.mouse.down(); await page.mouse.move(mx + 60, my - 40, { steps: 6 }); await page.mouse.up();
  await page.waitForTimeout(250);
  const b = await kam(page);
  assert.ok(Math.abs(b.x - a.x - 60) <= 2 && Math.abs(b.y - a.y + 40) <= 2, "the sheet follows the hand");
  const under = () => page.evaluate(([x, y]) => { const r = document.querySelector(".plan-tasi").getBoundingClientRect(); return [(x - r.left) / r.width, (y - r.top) / r.height]; }, [mx + 60, my - 40]);
  const before = await under();
  await page.mouse.wheel(0, -400); await page.waitForTimeout(300);
  const after = await under();
  assert.ok((await kam(page)).w > b.w * 1.3, "the wheel comes closer");
  assert.ok(Math.abs(before[0] - after[0]) < 0.004 && Math.abs(before[1] - after[1]) < 0.004, "towards the pointer");
  const node = await page.evaluateHandle(() => document.querySelector(".plan-kagit"));
  const zoomed = await kam(page);
  await page.click('.estate-pin[data-mesele]');
  await page.waitForTimeout(400);
  assert.equal(await page.locator(".plan .estate-pin.is-focus").count(), 1, "a face opens its matter");
  assert.ok(await page.locator(".dilekce.is-focus").count(), "and the petition on the board");
  assert.ok(await page.evaluate((n) => n === document.querySelector(".plan-kagit"), node), "a click does not draw the sheet again");
  assert.equal((await kam(page)).w, zoomed.w, "nor move the player's view");
  await page.click('[data-cam="iso"]'); await page.waitForTimeout(500);
  await page.click('.plan-cip[data-sistem="otopark"]');
  assert.match(await page.locator(".estate-status").textContent(), /Otopark: açık mesele yok/);
  await page.click('.plan-cip[data-sistem="asansor"]'); await page.waitForTimeout(200);
  assert.ok(await page.locator('.plan-levha.odakta [data-sistem="asansor"]').count(), "a plate with a matter opens it");
  await page.click('[data-zoom="1"]'); await page.waitForTimeout(450);
  assert.ok((await kam(page)).w > a.w * 1.3);
  await page.click('[data-cam="bina"]'); await page.waitForTimeout(450);
  await page.focus(".plan"); await page.keyboard.press("0"); await page.waitForTimeout(450);
  assert.ok(Math.abs((await kam(page)).w - a.w) < 2, "0 shows the whole estate again");
  await page.click('[data-act="expand"]'); await page.waitForTimeout(400);
  assert.deepEqual(await cakisma(page), []);
  await page.keyboard.press("Escape"); await page.waitForTimeout(300);
  await page.click('[data-act="settings"]');
  await page.click('[data-pref="time"] [data-value="day"]');
  assert.equal(await page.locator('.plan[data-saat="day"]').count(), 1);
  await page.click('.estate-check:has([data-pref="labels"])');
  assert.equal(await page.locator(".plan-cip").count(), 0, "names can be switched off, matters stay");
  assert.ok(await page.locator(".plan .estate-pin").count());
  await page.click('.estate-check:has([data-pref="labels"])');
  await page.keyboard.press("Escape");
  await page.click("#gece-turu"); await page.waitForTimeout(300);
  assert.equal(await page.locator(".plan-levhalar").isVisible(), false, "the night round keeps its secrets");
  assert.deepEqual(errors, []);
  console.log("hands: drag, wheel, buttons, keys, matters, settings, night round");

  for (const blok of [2, 10]) {
    const { page: p, context } = await open(blok, { w: 390, h: 632, touch: true });
    const cdp = await context.newCDPSession(p);
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 6 });
    await p.click('[data-act="expand"]'); await p.waitForTimeout(600);
    const r = await p.evaluate(async () => {
      const el = document.querySelector(".plan"); const q = el.getBoundingClientRect();
      const at = (type, x, y) => el.dispatchEvent(new PointerEvent(type, { pointerId: 1, bubbles: true, clientX: q.left + x, clientY: q.top + y, button: type === "pointermove" ? -1 : 0 }));
      el.setPointerCapture = () => {};
      const gaps = []; let work = 0; let last = performance.now();
      at("pointerdown", 200, 300);
      for (let i = 0; i < 90; i += 1) {
        await new Promise((d) => requestAnimationFrame(d));
        const t = performance.now(); gaps.push(t - last); last = t;
        at("pointermove", 200 + Math.sin(i / 9) * 120, 300 + Math.cos(i / 9) * 60);
        if (i % 3 === 0) el.dispatchEvent(new WheelEvent("wheel", { bubbles: true, cancelable: true, deltaY: Math.sin(i / 12) * 60, clientX: q.left + 200, clientY: q.top + 300 }));
        work += performance.now() - t;
      }
      at("pointerup", 200, 300);
      gaps.sort((x, y) => x - y);
      return { median: gaps[45], worst: gaps[89], work: work / 90 };
    });
    console.log(`${blok} blocks, processor / 6: median frame ${r.median.toFixed(1)} ms, worst ${r.worst.toFixed(0)} ms`);
    assert.ok(r.median < 40 && r.worst < 400, "moving the map never freezes the page");
    // At rest nothing runs: no frame is asked for in a second.
    const idle = await p.evaluate(async () => { let k = 0; const real = window.requestAnimationFrame; window.requestAnimationFrame = (f) => { k += /kare|adim/.test(f.name) ? 1 : 0; return real(f); }; await new Promise((d) => setTimeout(d, 1000)); window.requestAnimationFrame = real; return k; });
    assert.equal(idle, 0, "a map nobody touches does nothing");
    await context.close();
  }
} finally {
  await browser.close();
  server.close();
}
