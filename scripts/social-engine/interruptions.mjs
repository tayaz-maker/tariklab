// A thumb still on the glass when the phone rings, an hour away, and a turn with a full screen.
// Run on the actual build, in the same three browsers as phone.mjs.
import assert from "node:assert/strict";
import { join } from "node:path";
import { life } from "./road.mjs";
import { audit } from "./phone.mjs";
import { LIVES, KIDS, TABS, PAGES, COUNTERS, misread } from "./worst.mjs";

export async function interruptionChecks(browser, base, out) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 632 }, hasTouch: true, isMobile: true, reducedMotion: "reduce" });
  try {
    const { page, se, errs } = await life(ctx, base, true);
    const problems = [];
    // No pointerup arrives when the OS has taken the gesture. Try both reasons separately.
    for (const event of ["blur", "visibilitychange"]) {
      const stuck = await se((event) => {
        const zone = document.querySelector("#stick"),
          rect = zone.querySelector("b").getBoundingClientRect(),
          send = (target, type, dx) => target.dispatchEvent(new PointerEvent(type, { pointerId: 71, pointerType: "touch", clientX: rect.x + rect.width / 2 + dx, clientY: rect.y + rect.height / 2, bubbles: true, cancelable: true }));
        send(zone, "pointerdown", 0);
        send(zone, "pointermove", 78);
        if (!zone.classList.contains("run")) throw Error("the player never started running");
        const target = event === "blur" ? window : document;
        target.dispatchEvent(new Event(event));
        const active = zone.classList.contains("on") || zone.classList.contains("run");
        send(zone, "pointercancel", 78);
        return active;
      }, event);
      if (stuck) problems.push(`stick still held after ${event}`);
    }
    // A leftover finger on the picture must not turn a fresh drag into a pinch.
    const zoomed = await se(() => {
      const send = (id, kind, x) => document.querySelector("#view").dispatchEvent(new PointerEvent(kind, { pointerId: id, pointerType: "touch", clientX: x, clientY: 300, bubbles: true }));
      send(80, "pointerdown", 100);
      window.dispatchEvent(new Event("blur"));
      const before = window.__se.zoom().goal;
      send(81, "pointerdown", 150);
      send(81, "pointermove", 250);
      send(81, "pointercancel", 250);
      send(80, "pointercancel", 100);
      return before !== window.__se.zoom().goal;
    });
    if (zoomed) problems.push("a drag after blur zoomed the picture");

    await page.clock.install();
    const left = await se(() => {
      Object.defineProperty(document, "hidden", { configurable: true, value: true });
      document.dispatchEvent(new Event("visibilitychange"));
      return window.__se.world().tick;
    });
    await page.clock.fastForward(3600000);
    const back = await se(() => {
      delete document.hidden;
      document.dispatchEvent(new Event("visibilitychange"));
      return window.__se.world().tick;
    });
    if (left !== back) problems.push(`clock ran in background: ${back - left} ticks`);
    await page.waitForFunction((t) => window.__se.world().tick > t, back);

    await page.setViewportSize({ width: 844, height: 390 });
    await se(() => window.__se.banner("MAHALLENİN BÜYÜĞÜ", "Bölüm tamam"));
    await page.setViewportSize({ width: 320, height: 568 });
    const title = await page.locator("#banner canvas").boundingBox();
    if (!title || title.x < 0 || title.x + title.width > 320) problems.push("chapter clipped after turning the phone");

    await se(() => window.__se.open("pause"));
    await se(LIVES.dolu, KIDS);
    await se(() => {
      const s = window.__se, p = s.world().player;
      p.name = "Ş".repeat(40);
      p.bio.age = 78;
      p.fin.icra = { debt: 1200000, since: s.minute() - 40000, stage: 2 };
      p.props.push({ ...structuredClone(p.props.find((q) => q.id === "dk-cinar")), id: "dk-kosk", label: "Dükkân · Meydan Köşkü" });
      p.fish = 12;
      p.rent.due = s.minute() + 10000; // keep this snapshot between rent days
      p.rent.owed = 1234567;
      p.body.ill = true;
      p.body.flu = s.minute() + 9000;
      s.world().toast = { text: "Şükran Hanım sana haber gönderdi. Konuşacaklarınız varmış, kapının önünde bekliyor.", tick: s.world().tick };
    });
    await page.keyboard.press("Escape");
    await page.waitForTimeout(350);
    // the last three with a goal of five lines above everything, as some lives have it in a wide letter
    for (const [width, height, tall] of [[390, 632], [390, 844], [320, 568], [568, 320], [375, 553], [667, 375], [844, 390], [390, 632], [320, 568, 1], [375, 553, 1], [390, 632, 1]]) {
      await page.setViewportSize({ width, height });
      if (tall) await page.addStyleTag({ content: "#goal { min-height: 122px !important }" });
      await se((tall) => {
        const s = window.__se, w = s.world();
        // (with the tall goal a message of four lines as well: the end of a chapter says as much)
        w.toast = { text: `Kapının kilidi değişmiş. Kira borcun icrada, eşyaların kutularla bodrum kata indi. Orası ayda yedi yüz elli.${tall ? " Anahtar kapıcıda." : ""}`, tick: w.tick };
        s.banner("MAHALLENİN BÜYÜĞÜ", "Bölüm tamam");
      }, tall);
      await page.waitForTimeout(260);
      const overlaps = await se(() => {
        const shown = (q) => {
          const el = document.querySelector(q);
          return el?.offsetWidth && !el.closest("[hidden]") && getComputedStyle(el).visibility === "visible" ? el.getBoundingClientRect() : null;
        };
        const bad = [];
        for (const a of ["#prompt", "#toast", "#banner"]) {
          const r = shown(a);
          if (!r) bad.push(`${a} is missing`);
          for (const b of [".card.me", "#mini-open", "#goal", "#need", "#ping", "#job", "#self", "#prompt", "#toast", "#way i", "#way b", "#feed", "#stops > :nth-child(1) canvas", "#stops > :nth-child(2) canvas"]) {
            const t = shown(b);
            if (a !== b && r && t && Math.min(r.bottom, t.bottom) > Math.max(r.top, t.top) + 2 && Math.min(r.right, t.right) > Math.max(r.left, t.left) + 2) bad.push(`${a} overlaps ${b}`);
          }
        }
        const banner = shown("#banner canvas");
        if (!banner || banner.left < 0 || banner.right > innerWidth) bad.push("the chapter cannot be read");
        const bag = document.querySelector("#bag");
        for (const item of ["İcra borcu", "Kira borcu", "Bankada", "Kutuda", "Kovada"]) {
          if (!bag.textContent.includes(item)) bad.push(`dropped from the card: ${item}`);
        }
        if (bag.scrollHeight > bag.clientHeight) {
          bag.scrollTop = bag.scrollHeight;
          const last = bag.lastElementChild;
          if (!bag.scrollTop || last.getBoundingClientRect().bottom > bag.getBoundingClientRect().bottom + 1) bad.push("the end of the card is unreachable");
          bag.scrollTop = 0;
        }
        return bad;
      });
      for (const error of [...overlaps, ...await se(audit), ...await se(misread)]) problems.push(`${width}×${height} ${error}`);
      await page.screenshot({ path: join(out, `turn-${width}-${height}.png`) });
    }
    // The cards reach further and further down until nothing is left between them and the message: the announcement still covers neither it nor the button.
    for (const [width, height] of [[320, 568], [375, 553], [390, 632]]) for (const down of [120, 170, 210]) {
      await page.setViewportSize({ width, height });
      const free = await se((down) => {
        const s = window.__se, w = s.world(), left = document.querySelector(".leftcol");
        w.toast = { text: "Kapının kilidi değişmiş. Kira borcun icrada, eşyaların kutularla bodrum kata indi. Orası ayda yedi yüz elli.", tick: w.tick };
        left.style.paddingTop = `${down}px`;
        s.banner("MAHALLENİN BÜYÜĞÜ", "Bölüm tamam");
        return new Promise((ok) => setTimeout(() => {
          const box = (q) => document.querySelector(q).getBoundingClientRect(), b = box("#banner");
          left.style.paddingTop = "";
          ok(["#toast", "#prompt"].filter((q) => { const t = box(q); return Math.min(b.bottom, t.bottom) > Math.max(b.top, t.top) + 2 && Math.min(b.right, t.right) > Math.max(b.left, t.left) + 2; }));
        }, 260));
      }, down);
      for (const q of free) problems.push(`${width}×${height}, cards ${down} lower: #banner overlaps ${q}`);
    }
    // A long street message must make way immediately, even when opening the book pauses the next HUD update.
    const covered = await se(() => {
      const toast = document.querySelector("#toast");
      if (toast.hidden) throw Error("no message to interrupt");
      window.__se.open("journal", "life");
      return !toast.hidden;
    });
    if (covered) problems.push("a street message covers the book");
    // Check the letters actually drawn with this browser's fonts, including the crew at each corner.
    const clashes = await se(() => {
      const proto = CanvasRenderingContext2D.prototype, paint = proto.fillText, draw = proto.drawImage, labels = [], bad = [];
      proto.drawImage = function (pic, x, y, ...args) {
        if (this.canvas.id === "city" && args.length === 2) {
          for (const q of labels) if (q.x + q.r > x && q.x - q.r < x + args[0] && q.y + 5 > y && q.y - 5 < y + args[1]) bad.push("a pin covers " + q.text);
        }
        return draw.call(this, pic, x, y, ...args);
      };
      proto.fillText = function (text, x, y, ...rest) {
        if (this.canvas.id === "city") {
          const r = this.measureText(text).width / 2;
          for (const q of labels) if (Math.abs(q.y - y) < 10 && Math.abs(q.x - x) < q.r + r) bad.push([text, q.text].join(" covers "));
          labels.push({ text, x, y, r });
        }
        return paint.call(this, text, x, y, ...rest);
      };
      try {
        for (const who of ["", "sen", "keten", "bulut"]) {
          labels.length = 0;
          for (const t of Object.values(window.__se.world().turf)) Object.assign(t, { who, grip: 100 });
          window.__se.open("map");
          if (!labels.some((q) => q.text === "Amgülü") || !labels.some((q) => q.text.startsWith("Çarşı:"))) bad.push("missing place name");
        }
      } finally {
        proto.fillText = paint;
        proto.drawImage = draw;
      }
      return bad;
    });
    problems.push(...clashes);
    const pages = [
      ...TABS.map((t) => ["journal", t]),
      ...["pause", "help", "saves", "map", "kol", "miras", ...COUNTERS.map((c) => `svc:${c}`)].map((k) => [k]),
      ...PAGES.map((t) => ["phone", t]),
      ...["gec", "duzen", "ajanda"].map((t) => ["zaman", t]),
    ];
    let looked = 0;
    for (const [held, width, height] of [["cezaevi", 390, 632], ["asker", 844, 390], ["hastane", 320, 568], ["memleket", 390, 844]]) {
      await se((held) => {
        const s = window.__se, w = s.world();
        s.open("pause");
        w.player.held = held;
        w.player.sleepUntil = s.minute() + 1500;
      }, held);
      await page.setViewportSize({ width, height });
      if (held === "hastane") await page.addStyleTag({ content: "body { font-size: 20px !important }" });
      for (const [k, tab] of pages) {
        const ok = await se(([k, tab]) => {
          const s = window.__se;
          if (k !== "phone") return s.open(k, tab);
          s.phone(tab, tab === "bende" ? "1" : "");
          return true;
        }, [k, tab]);
        if (!ok) problems.push(`${held}: failed to open ${k}`);
        for (const error of [...await se(audit), ...await se(misread)]) problems.push(`${held} ${k} ${tab ?? ""}: ${error}`);
        looked++;
      }
    }
    problems.push(...errs, ...await se(() => window.__se.errors()));
    assert.deepEqual(problems, []);
    return { looked, back, zoomed };
  } finally {
    await ctx.close();
  }
}
