// Start a grocer's in Daramcık, walk into the second shop in Kadıköy, use its till from home and return in person.
import assert from "node:assert/strict";
import { join } from "node:path";
import { SIZES, audit } from "./phone.mjs";
import { life } from "./road.mjs";

const PHONES = [...SIZES, [390, 700], [390, 632]];
const DESK = [[1366, 768]];
const cents = (v) => Math.round(v * 100);
// April 2017, Kadıköy, Nezih. Fixed costs of ₺4,037.90 a month, rounded separately for each reserve.
const SETUP = 451000, TEN_DAYS = 134597, FIVE_DAYS = 67298, HALF_EQUIPMENT = 119500; // kuruş
const svc = (id) => `#panel [data-svc="${id}"]`;
const ph = (id) => `#panel [data-ph="${id}"]`;

// On desktop the keyboard shortcuts in the HUD are deliberately smaller than a touch target.
// Check the actual sheet and its scroll containers, including controls below the fold.
function desktop() {
  const bad = [], panel = document.querySelector("#panel");
  const root = panel.hidden ? document.querySelector("#prompt") : panel.firstElementChild;
  if (!root?.getClientRects().length) return ["missing panel or street prompt"];
  const frame = root.getBoundingClientRect();
  if (frame.left < -1 || frame.top < -1 || frame.right > innerWidth + 1 || frame.bottom > innerHeight + 1) bad.push("frame outside viewport");
  for (const el of [root, ...root.querySelectorAll(".ph-screen, .ph-body, .ph-tabs")]) {
    if (el.scrollWidth > el.clientWidth + 1) bad.push(`${el.className} scrolls sideways`);
  }
  for (const b of root.querySelectorAll("button")) {
    if (!b.getClientRects().length) continue;
    const r = b.getBoundingClientRect(), label = b.textContent.trim().slice(0, 35);
    if (r.left < frame.left - 1 || r.right > frame.right + 1) bad.push(`${label} outside the panel`);
    if (r.top < frame.top - 1 || r.bottom > frame.bottom + 1) {
      const box = b.closest(".sheet, .ph-body");
      if (!box || box.scrollHeight <= box.clientHeight || !/auto|scroll/.test(getComputedStyle(box).overflowY)) bad.push(`${label} cannot be reached`);
    }
  }
  return bad;
}

export async function subeChecks(browser, base, out) {
  const problems = [], errors = [];
  let looked = 0;
  for (const touch of [true, false]) {
    const sizes = touch ? PHONES : DESK, [width, height] = sizes.at(-1);
    const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: touch ? 2 : 1, hasTouch: touch, isMobile: touch });
    try {
      const { page, errs, se } = await life(ctx, base, touch);
      const press = async (selector) => {
        const b = page.locator(selector);
        await b.scrollIntoViewIfNeeded({ timeout: 6000 });
        if (touch) await b.tap({ timeout: 6000 });
        else await b.click({ timeout: 6000 });
      };
      const look = async (label, photo = false) => {
        await page.waitForTimeout(260);
        for (const [width, height] of sizes) {
          if (touch) {
            await page.setViewportSize({ width, height });
            await page.waitForTimeout(60);
          }
          looked++;
          for (const b of await se(touch ? audit : desktop)) problems.push(`${label} at ${width}×${height}: ${b}`);
          if (photo && (!touch || width === 320 || height === 632 || height === 375)) {
            await page.screenshot({ path: join(out, `sube-${label}-${width}x${height}.png`) });
          }
        }
      };
      const read = () => se(() => {
        const s = window.__se, p = s.world().player, shop = p.shop;
        return { minute: s.minute(), cash: p.money, bank: p.fin.bank, till: shop?.till, at: shop?.at, kind: shop?.kind, branches: shop?.subeler ?? [] };
      });
      const tomorrow = () => se(() => {
        const s = window.__se, w = s.world(), p = w.player;
        window.__sus();
        s.skipTo(0);
        s.skipTo(11 * 60);
        w.convo = null;
        p.career.at = null;
        Object.assign(p, { energy: 95, hunger: 5, thirst: 0, seat: null, held: null, sleepUntil: 0 });
        p.done.restDay = Math.floor(s.minute() / 1440);
      });
      const prompt = async () => {
        await page.waitForFunction(() => {
          const s = window.__se, b = document.querySelector("#prompt");
          return s.arrived() && s.venue() === "kad.cizgi" && s.target()?.id === "sube" && !b.hidden && b.getAttribute("aria-label") === s.target().label;
        }, null, { timeout: 12000 });
        if (touch) await press("#prompt");
        else await page.keyboard.press("e");
        await page.waitForSelector('#panel[data-page="svc:sube"]', { timeout: 6000 });
        assert.match(await page.textContent("#panel"), /Kadıköy · Saatli Han/);
      };
      const visit = async (first) => {
        await se(() => window.__se.git("kadikoy"));
        await se(() => { Object.assign(window.__se.world().player, { x: 47.5, y: 9.6, fx: 0, fy: -1 }); });
        await press(first ? '#panel button.primary[data-a="close"]' : ph("kapa"));
        await page.waitForSelector("#panel", { state: "hidden" });
        assert.equal(await se(() => window.__se.venue()), null);
        if (touch) {
          // Aim above the heads of passers-by. Tapping the facade walks through its door.
          await page.waitForTimeout(800);
          const [x, y] = await se(() => window.__se.toScreen(47.5, 5.8));
          await page.touchscreen.tap(x, y);
          await page.waitForFunction(() => window.__se.arrived() && window.__se.venue() === "kad.cizgi", null, { timeout: 12000 });
        } else {
          await page.keyboard.down("w");
          try {
            await page.waitForFunction(() => window.__se.venue() === "kad.cizgi", null, { timeout: 12000 });
          } finally {
            await page.keyboard.up("w");
          }
        }
        // Only steer to the counter. Opening it requires the actual prompt or the E key.
        await se(() => window.__se.goto(51.5, 6.5));
        await page.waitForFunction(() => window.__se.arrived() && window.__se.target()?.id === "sube", null, { timeout: 12000 });
        if (first) await look("tezgah", true);
        await prompt();
      };

      await se(() => {
        window.__sus();
        const s = window.__se, p = s.world().player;
        p.rpg.attr.zihin = 7;
        p.done.zaman = 1;
        p.fin.bank = 2000000;
        s.open("svc:yer:selvi");
      });
      await press(svc("ac:bakkal"));
      const main = await read();
      assert.equal(main.at, "selvi");
      assert.equal(main.kind, "bakkal");
      await tomorrow();
      assert.ok(await se(() => window.__se.world().player.shop.ready <= window.__se.minute()));
      await visit(true);
      await look("mudurler", true);
      const before = await read();
      await press(svc("go:sube:nezih"));
      assert.deepEqual(await read(), before, "viewing a quote spends nothing");
      assert.match(await page.textContent(svc("ac:nezih:evet")), /₺5\.855,97/);
      await look("teklif", true);
      await press(svc("ac:nezih:evet"));
      const opened = await read(), [branch] = opened.branches;
      assert.equal(opened.branches.length, 1);
      assert.equal(branch.semt, "kadikoy");
      assert.equal(branch.mudur, "nezih");
      assert.equal(branch.ready, (Math.floor(before.minute / 1440) + 1) * 1440 + 7 * 60);
      assert.equal(cents(before.bank) - cents(opened.bank), SETUP + TEN_DAYS, "fitting out and ten days of working capital");
      assert.equal(cents(branch.kasa), TEN_DAYS);
      assert.equal(opened.cash, before.cash);
      assert.equal(opened.till, before.till);
      assert.ok(await page.locator(svc("denetle")).isDisabled(), "no receipts before opening day");
      await look("acildi");

      await se(() => window.__se.git("daramcik"));
      await tomorrow();
      await se(() => window.__se.phone("dukkan"));
      await look("defter");
      await press(ph("yaprak:sube"));
      assert.match(await page.textContent("#panel"), /Kadıköy/);
      assert.equal(await page.locator("#panel .ph-job b").filter({ hasText: /^Açık$/ }).count(), 1);
      await se(() => {
        const w = window.__se.world();
        w.toast = { text: "Sokaktaki son haber", tick: w.tick + 1 };
      });
      await page.waitForFunction(() => document.querySelector("#toast").textContent.includes("Sokaktaki son haber"));
      assert.equal(await page.locator("#toast").isVisible(), false, "a street hint cannot cover the transfer controls");
      await look("telefon", true);
      const transfer = async (id, amount) => {
        const was = await read();
        await press(ph(`sube:kadikoy:${id}`));
        const now = await read();
        assert.equal(cents(was.bank) - cents(now.bank), amount, id + " bank");
        assert.equal(cents(now.branches[0].kasa) - cents(was.branches[0].kasa), amount, id + " till");
        assert.equal(now.cash, was.cash);
        assert.equal(now.till, was.till);
        await look(id);
      };
      await transfer("yatir", FIVE_DAYS);
      await transfer("cek", -TEN_DAYS);
      assert.equal(cents((await read()).branches[0].kasa), FIVE_DAYS, "five days remain in the branch till");
      assert.ok(await page.locator(ph("sube:kadikoy:cek")).isDisabled(), "the reserve cannot be withdrawn");

      await visit(false);
      await look("denetle", true);
      const start = await read();
      await press(svc("denetle"));
      await page.waitForFunction((m) => window.__se.minute() >= m + 10 && !window.__se.world().player.held, start.minute, { timeout: 12000 });
      await prompt();
      const checked = await read();
      assert.equal(checked.branches[0].denetim, Math.floor(start.minute / 1440));
      assert.ok(await page.locator(svc("denetle")).isDisabled(), "counting the same receipts twice is not allowed");
      assert.equal(checked.bank, start.bank);
      assert.equal(cents(checked.branches[0].kasa), cents(start.branches[0].kasa + start.branches[0].eksik));
      await look("denetlendi");
      await press(svc("go:sube:devret"));
      assert.deepEqual(await read(), checked, "the branch stays open until confirmed");
      await look("devir", true);
      await press(svc("devret:evet"));
      const sold = await read();
      assert.equal(sold.branches.length, 0);
      assert.equal(sold.at, main.at);
      assert.equal(sold.kind, main.kind);
      assert.equal(sold.till, checked.till);
      assert.equal(sold.cash, checked.cash);
      assert.equal(cents(sold.bank) - cents(checked.bank), cents(checked.branches[0].kasa) + HALF_EQUIPMENT, "till plus half the equipment");
      await look("devredildi");
      await se(() => window.__se.phone("dukkan"));
      await press(ph("yaprak:sube"));
      assert.match(await page.textContent("#panel"), /Saatli Han/);
      assert.equal(await page.locator('#panel [data-ph^="sube:kadikoy:"]').count(), 0, "the sold till is gone from the telephone");
      await look("bos", true);
      errors.push(...errs, ...await se(() => window.__se.errors()));
    } finally {
      await ctx.close();
    }
  }
  return { looked, problems, errors };
}
