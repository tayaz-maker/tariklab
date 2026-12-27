// Steering and braking occupy different fingers. Test the layout before pausing the clock for the driving checks.
import assert from "node:assert/strict";
import { join } from "node:path";
import { SIZES, audit } from "./phone.mjs";
import { life } from "./road.mjs";

function controls(desk) {
  const bad = [], boxes = [];
  const buttons = desk ? ["#zoom", "#mini-open"] : ["#stick .ring", "#brake", "#horn"];
  for (const q of [...buttons, "#prompt", ".keys", "#dash"]) {
    const el = document.querySelector(q), r = el.getBoundingClientRect();
    if (r.width < 44 || r.height < 44 || r.left < 0 || r.right > innerWidth || r.top < 0 || r.bottom > innerHeight) bad.push(q + " out of reach");
    for (const [name, b] of boxes) if (r.left < b.right && r.right > b.left && r.top < b.bottom && r.bottom > b.top) bad.push(q + " covers " + name);
    boxes.push([q, r]);
    if (q !== "#dash" && !el.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2))) bad.push(q + " cannot be pressed");
  }
  return bad;
}

export async function frenChecks(browser, base, out) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 632 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
  try {
    await ctx.addInitScript(() => {
      localStorage.setItem("tariklab.social-engine.sound", "off");
      localStorage.setItem("tariklab.social-engine.music", "off");
    });
    await ctx.clock.install();
    const { page, errs, se } = await life(ctx, base, true);
    assert.equal(await se(() => window.__se.sound().on), false);
    await se(() => {
      window.__sus();
      const qa = window.__se, w = qa.world(), p = w.player;
      w.convo = w.toast = p.career.at = null;
      w.weather = { kind: "clear", from: 0, to: 1e9 };
      for (const n of w.npcs) n.hidden = "away";
      p.phone.f.stopped = qa.minute();
      p.licence.st = 3;
      p.done.drive = 1;
      Object.assign(p, { x: 28, y: 11.95, on: 71 });
      p.cars = [{ id: 71, k: "araba", x: p.x, y: p.y, a: 0, v: 0, fuel: 1, cond: 99, col: 3, how: "own", tax: 1e12 }];
    });
    await page.waitForSelector("#brake");
    const desktops = [700, 1024, 1280, 1440], sizes = [...SIZES, [568, 320], [390, 632]];
    const hand = (pointerType) => se((pointerType) => document.dispatchEvent(new PointerEvent("pointerdown", { pointerType, bubbles: true })), pointerType);
    await hand("mouse");
    for (const width of desktops) {
      await page.setViewportSize({ width, height: 720 });
      await page.waitForSelector("#brake", { state: "hidden" });
      assert.ok(await page.isVisible("#dash kbd"));
      assert.deepEqual(await se(controls, true), [], `Desktop ${width}`);
    }
    await hand("touch");
    await page.waitForSelector("#brake");
    for (const [width, height] of sizes) {
      await page.setViewportSize({ width, height });
      assert.match(await page.textContent("#prompt"), /İn/);
      assert.deepEqual([...(await se(audit)), ...(await se(controls))], [], `${width}×${height}`);
    }
    await page.screenshot({ path: join(out, "fren-phone.png") });
    await page.clock.pauseAt(await se(() => Date.now() + 60000));
    const drive = async (ms) => {
      await page.clock.runFor(ms);
      return se(() => {
        const p = window.__se.world().player, c = p.cars.find((c) => c.id === p.on);
        return { v: c.v, x: c.x, right: p.mx > 0, held: "brake" in p };
      });
    };
    await page.keyboard.down("ArrowRight");
    const ahead = await drive(850);
    assert.ok(ahead.v > 2 && !ahead.held);
    await page.keyboard.down("ShiftLeft");
    const slower = await drive(100);
    assert.ok(slower.held && slower.v > 0 && slower.v < ahead.v);
    const back = await drive(1400);
    assert.ok(back.v < 0 && (await drive(200)).x < back.x);
    assert.equal(await page.textContent("#dash-unit"), "Geri");
    assert.ok(Number(await page.textContent("#dash-v")) > 0);
    await page.keyboard.press("Space");
    assert.ok(await se(() => window.__se.world().player.phone.f.horn > 0));
    await page.keyboard.up("ShiftLeft");
    await page.keyboard.up("ArrowRight");
    const stop = await drive(900);
    assert.equal(stop.v, 0);
    assert.equal(stop.held, false);

    const finger = (target, id, type, dx = 0) => se(([target, id, type, dx]) => {
      const el = document.querySelector(target), r = el.getBoundingClientRect();
      el.dispatchEvent(new PointerEvent(type, {
        bubbles: true, cancelable: true, pointerId: id, pointerType: "touch", isPrimary: id === 1,
        clientX: r.x + r.width / 2 + dx, clientY: r.y + r.height / 2,
      }));
    }, [target, id, type, dx]);
    await finger("#stick .ring", 1, "pointerdown");
    await finger("#stick .ring", 1, "pointermove", 72);
    const forward = await drive(500);
    assert.ok(forward.right && forward.v > 0 && !forward.held);
    await finger("#brake", 2, "pointerdown");
    const together = await drive(1200);
    assert.ok(together.right && together.held && together.v < 0);
    const horn = () => se(() => window.__se.world().player.phone.f.horn), sounded = await horn();
    await finger("#horn", 3, "pointerdown");
    await finger("#horn", 3, "pointerup");
    assert.ok(await horn() > sounded);
    await finger("#stick", 1, "pointerup");
    assert.ok((await drive(100)).held);
    await page.keyboard.down("ShiftRight");
    await finger("body", 2, "pointerup");
    assert.ok(await se(() => window.__se.world().player.brake));
    await page.keyboard.up("ShiftRight");
    assert.equal((await drive(100)).held, false);
    for (const event of ["pointerup", "pointercancel", "lostpointercapture", "blur", "pause"]) {
      await finger("#brake", 2, "pointerdown");
      assert.ok((await drive(100)).held);
      if (event === "blur") await se(() => window.dispatchEvent(new Event("blur")));
      else if (event === "pause") {
        await page.keyboard.press("Escape");
        assert.ok(await page.isVisible("#panel"));
        await page.keyboard.press("Escape");
      } else await finger(event === "pointerup" ? "body" : "#brake", 2, event);
      assert.equal((await drive(100)).held, false, event);
    }
    assert.equal((await drive(900)).v, 0);
    await page.locator("#prompt").dispatchEvent("click");
    await page.clock.runFor(300);
    assert.equal(await se(() => window.__se.world().player.on), null);
    for (const q of ["#brake", "#horn", "#dash"]) assert.equal(await page.isVisible(q), false, q);
    assert.deepEqual([...errs, ...(await se(() => window.__se.errors()))], []);
    return { phones: sizes.length, desktops: desktops.length, keyboard: true, fingers: 3, reverse: true };
  } finally {
    await ctx.close();
  }
}
