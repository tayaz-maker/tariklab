import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";

const SLOT = "tariklab.nextwave.son-kasaba.slot1";
/** What the living picture says about itself, and whether there is really something on it. */
const view = (surface) =>
  surface.evaluate(() => {
    const { month, hour, people, lit } = document.querySelector(".village").dataset,
      land = document.querySelector(".village-plate.is-shown .village-land"),
      sheet = Object.assign(document.createElement("canvas"), { width: 160, height: 100 }),
      pen = sheet.getContext("2d", { willReadFrequently: true });
    pen.drawImage(land, 0, 0, 160, 100);
    const { data } = pen.getImageData(0, 30, 160, 70),
      shades = new Set();
    let solid = 0;
    for (let i = 0; i < data.length; i += 4) {
      if (data[i + 3] > 250) solid++;
      shades.add((data[i] >> 4) * 256 + (data[i + 1] >> 4) * 16 + (data[i + 2] >> 4));
    }
    return {
      month: Number(month),
      hour,
      people: Number(people),
      lit: Number(lit),
      solid: solid / (160 * 70),
      shades: shades.size,
    };
  });
const settled = (surface, month, hour, people) =>
  surface.waitForFunction(
    ([m, h, p]) => {
      const now = document.querySelector(".village")?.dataset;
      return (
        now && Number(now.month) === m && (!h || now.hour === h) && (!p || Number(now.people) === p)
      );
    },
    [month, hour, people],
    { timeout: 20000 },
  );

/** The village is on the screen from the first moment, and its doors open. */
async function villageBrowser(page, surface, read, lang) {
  const start = await read();
  await settled(surface, 1, "morning", 900);
  const first = await view(surface);
  assert.ok(first.solid > 0.97, `the picture covers ${first.solid} of its frame`);
  assert.ok(first.shades > 90, `only ${first.shades} shades`);
  assert.ok(first.lit >= 70, `${first.lit} lit houses`);
  assert.equal(await surface.locator(".plate strong").innerText(), "DALIYARAK");
  assert.match(
    await surface.locator(".plate").innerText(),
    lang === "en" ? /Pop\. 900/ : /Nüfus 900/,
  );
  assert.equal(await surface.locator(".pin").count(), 13);
  // The village comes before the papers, on a desk and on a phone.
  for (const [width, height, share] of [
    [1440, 900, 0.45],
    [390, 844, 0.35],
    [844, 390, 0.35],
  ]) {
    await page.setViewportSize({ width, height });
    const box = await surface.evaluate(() => {
      const r = document.querySelector(".village").getBoundingClientRect();
      return {
        seen:
          (Math.min(innerHeight, r.bottom) - Math.max(0, r.top)) * Math.min(innerWidth, r.width),
        all: innerWidth * innerHeight,
      };
    });
    assert.ok(
      box.seen / box.all > share,
      `${width}x${height}: the village fills ${(box.seen / box.all).toFixed(2)} of the screen`,
    );
    // Every pin can be reached with a finger or a mouse, once the village is painted for this size.
    await surface.waitForTimeout(400);
    await surface.waitForSelector(".village-pins:not(.is-late)");
    const hidden = await surface.evaluate(() =>
      [...document.querySelectorAll(".pin:not([hidden])")]
        .filter((pin) => {
          const r = pin.querySelector(".pin-mark").getBoundingClientRect(),
            top = document.elementFromPoint((r.left + r.right) / 2, (r.top + r.bottom) / 2);
          return r.width && !top?.closest(".pin");
        })
        .map((pin) => pin.dataset.place),
    );
    assert.deepEqual(hidden, [], `${width}x${height}: pins under something else`);
    // Two people talk at once: no word lies under the other's balloon or tail.
    const talk = await surface.evaluate(() => {
      const said = [...document.querySelectorAll(".pin:not([hidden]) .pin-balloon")].map((el) => {
        const box = el.getBoundingClientRect(),
          mark = el.parentElement.querySelector(".pin-mark").getBoundingClientRect(),
          x = (mark.left + mark.right) / 2,
          up = el.dataset.side === "up",
          tail = up ? new DOMRect(x - 3, box.bottom, 6, Math.max(0, mark.top - box.bottom)) : null;
        const words = document.createRange();
        words.selectNodeContents(el);
        const text = words.getBoundingClientRect();
        return {
          box,
          tail,
          whole:
            text.left >= box.left &&
            text.right <= box.right &&
            text.top >= box.top - 1 &&
            text.bottom <= box.bottom + 1,
        };
      });
      const meet = (a, b) =>
        Boolean(a && b) &&
        Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 &&
        Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1;
      return {
        many: said.length,
        cut: said.filter((one) => !one.whole).length,
        clash: said.filter((one) =>
          said.some((o) => o !== one && (meet(one.box, o.box) || meet(one.tail, o.box))),
        ).length,
      };
    });
    assert.ok(talk.many > 0, "somebody asks for something in the first month");
    assert.deepEqual([talk.cut, talk.clash], [0, 0], `${width}x${height}: balloons in the way`);
  }
  await page.setViewportSize({ width: 1440, height: 900 });
  // A door opens its building; a request at the door stands on the same sheet.
  await surface.locator('.pin[data-place="school"]').click();
  assert.equal(
    await surface.locator("[data-place-open]").getAttribute("data-place-open"),
    "school",
  );
  assert.ok(await surface.locator('#town-panel [data-command="repair:school"]').isVisible());
  assert.ok(await surface.locator('#town-panel [data-command="talk:elif"]').isVisible());
  await surface.locator(".pin.has-request").first().click();
  assert.ok(await surface.locator("#town-panel [data-request]").first().isVisible());
  assert.deepEqual((await read()).used, start.used, "looking around costs nothing");
}

/** Leafing back shows the village of that month and changes nothing. */
async function albumBrowser(surface, read) {
  const saved = await read();
  await surface.locator("#phone-open").click();
  await surface.locator('.phone-app[data-screen="history"]').click();
  const slide = (value) =>
    surface.locator("#album-month").evaluate((slider, v) => {
      slider.value = String(v);
      slider.dispatchEvent(new Event("input", { bubbles: true }));
    }, value);
  await slide(0);
  await settled(surface, 1, "golden", 900);
  const first = await view(surface);
  await slide(24);
  const people = saved.cohorts.reduce((sum, c) => sum + c.count, 0);
  await settled(surface, 24, "golden", people);
  const last = await view(surface);
  assert.notEqual(last.lit, first.lit, "the lights tell what happened");
  const after = await read();
  assert.deepEqual({ ...after, ui: null }, { ...saved, ui: null }, "the album is only looked at");
}

/** "24 ayda köyüm": made on the device, read back by the browser's own decoder. */
async function filmBrowser(page, surface, lang, out) {
  const asked = [];
  page.on("request", (r) => asked.push(new URL(r.url()).pathname));
  await surface.locator("#film-open").click();
  // Closed in the middle, the work is given up; asked for again, it is made.
  await surface.locator(".film progress").waitFor();
  await surface.locator(".film-close").click();
  await surface.locator(".film").waitFor({ state: "detached" });
  await surface.locator("#film-open").click();
  await surface.locator(".film[data-ready] img").waitFor({ timeout: 90000 });
  const film = await surface.evaluate(async () => {
    const link = document.querySelector(".film-save"),
      bytes = new Uint8Array(await (await fetch(link.href)).arrayBuffer()),
      decoder = new ImageDecoder({ type: "image/gif", data: bytes });
    await decoder.tracks.ready;
    await decoder.completed;
    const { frameCount, repetitionCount } = decoder.tracks.selectedTrack,
      sheet = new OffscreenCanvas(48, 60),
      pen = sheet.getContext("2d", { willReadFrequently: true }),
      seen = [];
    let time = 0,
      size = null;
    for (let i = 0; i < frameCount; i++) {
      const { image } = await decoder.decode({ frameIndex: i });
      time += image.duration / 1000;
      size = [image.displayWidth, image.displayHeight];
      pen.drawImage(image, 0, 0, 48, 60);
      // The village in the middle of the picture, without the words above and the sign below.
      seen.push(Array.from(pen.getImageData(0, 16, 48, 30).data).join());
      image.close();
    }
    let text = "";
    for (let i = 0; i < bytes.length; i += 8192)
      text += String.fromCharCode(...bytes.subarray(i, i + 8192));
    return {
      name: link.download,
      frameCount,
      loops: repetitionCount === Infinity,
      time,
      size,
      pictures: new Set(seen).size,
      data: btoa(text),
    };
  });
  const bytes = Buffer.from(film.data, "base64");
  writeFileSync(`${out}/son-kasaba-${lang}-film.gif`, bytes);
  assert.equal(bytes.subarray(0, 6).toString(), "GIF89a");
  assert.ok(bytes.length <= 3e6, `the film weighs ${bytes.length} bytes`);
  assert.equal(film.size[0] / film.size[1], 0.8);
  assert.equal(film.name, "daliyarak-24-ay.gif");
  assert.ok(film.frameCount >= 26 && film.frameCount <= 40, `${film.frameCount} pictures`);
  assert.ok(film.pictures > 20, `the village changes only ${film.pictures} times`);
  assert.ok(film.loops);
  assert.ok(film.time > 11000 && film.time < 18000, `${film.time} ms`);
  assert.equal(asked.filter((path) => path.includes("gifenc")).length, 1);
  await page.screenshot({ path: `${out}/son-kasaba-${lang}-film.png`, fullPage: false });
  for (const [width, height] of [
    [390, 844],
    [844, 390],
    [320, 568],
    [1440, 900],
  ]) {
    await page.setViewportSize({ width, height });
    const box = await surface.evaluate(() => {
      const film = document.querySelector(".film").getBoundingClientRect(),
        save = document.querySelector(".film-save");
      save.scrollIntoView({ block: "nearest" });
      const r = save.getBoundingClientRect();
      return {
        left: film.left,
        right: innerWidth - film.right,
        top: film.top,
        bottom: innerHeight - film.bottom,
        wide:
          document.querySelector(".film").scrollWidth - document.querySelector(".film").clientWidth,
        reach: r.top >= 0 && r.bottom <= innerHeight,
      };
    });
    assert.ok(
      Math.min(box.left, box.right, box.top, box.bottom) >= 0 && box.wide <= 1 && box.reach,
      `${width}x${height}: ${JSON.stringify(box)}`,
    );
  }
  const [file] = await Promise.all([
    page.waitForEvent("download"),
    surface.locator(".film-save").click(),
  ]);
  assert.equal(file.suggestedFilename(), "daliyarak-24-ay.gif");
  assert.ok(readFileSync(await file.path()).equals(bytes), "the file is the film on the screen");
  await surface.locator(".film-close").click();
  await surface.locator(".film").waitFor({ state: "detached" });
}

/**
 * The 3D village on whatever card this machine has. Where there is none the painter must stand in;
 * where there is one it opens, keeps still for those who asked for it, and when the card is lost
 * in the middle of the game the painter takes over and the game goes on.
 */
async function worldBrowser(page, out) {
  const context = await page.context().browser().newContext({
      viewport: { width: 640, height: 420 },
      reducedMotion: "reduce",
    }),
    tab = await context.newPage(),
    errors = [];
  tab.on("pageerror", (error) => errors.push(error.message));
  try {
    await tab.goto(new URL("/games/son-kasaba/index.html?manzara=3d", page.url()).href);
    const card = await tab.evaluate(() => {
      const gl = document.createElement("canvas").getContext("webgl2");
      return Boolean(gl?.getExtension("EXT_color_buffer_float") || gl?.getExtension("EXT_color_buffer_half_float"));
    });
    const kind = (want) =>
      tab.waitForFunction((k) => document.querySelector(".village")?.dataset.kind === k, want, {
        timeout: 90000,
      });
    await kind(card ? "world" : "painting");
    await tab.locator("#menu-new").click();
    await tab.locator("#confirm-start").click();
    await settled(tab, 1, "morning", 900);
    if (card) {
      await tab.waitForTimeout(3500);
      const place = () =>
        tab.locator('.pin[data-place="hall"]').evaluate((pin) => pin.style.transform);
      const first = await place();
      await tab.mouse.move(80, 200);
      await tab.waitForTimeout(1500);
      assert.equal(await place(), first, "the camera moves although less motion was asked for");
      await tab.screenshot({ path: `${out}/son-kasaba-3d.png` });
      await tab.evaluate(() => {
        const canvas = document.querySelector(".village-world");
        canvas.getContext("webgl2").getExtension("WEBGL_lose_context").loseContext();
      });
      await kind("painting");
      assert.equal(await tab.locator(".village-world").count(), 0);
    }
    await tab.locator("#town-advance").click();
    await settled(tab, 2, "morning");
    // Whoever plays with the keyboard stays where they were, although the page is written anew.
    await tab.locator('.town-nav [data-screen="services"]').focus();
    await tab.keyboard.press("Enter");
    assert.equal(await tab.evaluate(() => document.activeElement?.dataset.screen), "services");
    // The menu comes without loading the page again, and the way back leads to the same month.
    await tab.evaluate(() => (globalThis.samePage = true));
    await tab.locator("#town-menu").click();
    await tab.locator("#menu-continue").click();
    await settled(tab, 2);
    assert.equal(await tab.evaluate(() => globalThis.samePage), true);
    assert.deepEqual(errors, []);
  } finally {
    await context.close();
  }
}

/** The phone: what is done on it is told on it, it stays where it was, and it can be left by keyboard. */
async function phoneBrowser(page, surface, read) {
  const open = () => surface.locator("#phone-open").click(),
    app = (name) => surface.locator(`.phone-app[data-app="${name}"]`).click(),
    note = () => surface.locator(".phone-note").innerText();
  await open();
  assert.ok(await surface.evaluate(() => document.querySelector("#town-desk").inert), "the desk is out of reach behind the phone");
  assert.equal(await surface.locator(".phone-app").count(), 10);
  await app("map");
  assert.equal(await surface.locator(".phone-map .map-pin").count(), 13);
  await surface.locator('.phone [data-app=""]').click();
  // A request comes as a message and is answered from the pocket.
  const asked = (await read()).events.filter((e) => e.status === "open");
  await app("messages");
  assert.equal(await surface.locator(".chat").count(), asked.length);
  if (asked.length) {
    await page.waitForTimeout(180);
    await surface.locator(`.phone [data-command="event:${asked[0].id}:decline"]`).click();
    assert.equal((await read()).events.find((e) => e.id === asked[0].id).status, "resolved");
    const open = (await read()).events.filter((e) => e.status === "open").map((e) => e.id);
    assert.equal(await surface.locator(".chat").count(), open.length);
    assert.ok(!open.includes(asked[0].id), "an answered message is gone");
  }
  await surface.locator('.phone [data-app=""]').click();
  await app("market");
  const before = await read();
  await surface.locator('.phone [data-command="buy:tanker"]').scrollIntoViewIfNeeded();
  const at = await surface.locator(".phone-screen").evaluate((el) => el.scrollTop);
  assert.ok(at > 0);
  await page.waitForTimeout(180);
  await surface.locator('.phone [data-command="buy:tanker"]').click();
  const after = await read();
  assert.deepEqual(after.vehicles, ["tanker"]);
  assert.ok(after.budget < before.budget);
  assert.match(await note(), /130[.,\s]000 TL/);
  assert.ok(Math.abs((await surface.locator(".phone-screen").evaluate((el) => el.scrollTop)) - at) < 60, "the page stays where it was");
  await surface.locator('.phone [data-app=""]').click();
  // The village's papers know about the tanker, ask for no sign-in and lead to the page that deals with each.
  await app("citizen");
  assert.match(await surface.locator('.papers [data-app="market"] small').innerText(), /1/);
  assert.equal(await surface.locator(".papers button").count(), 5);
  assert.equal(await surface.locator(".phone :is(input, form)").count(), 0);
  assert.equal(await surface.locator('.phone [data-command="civic:housing"]').count(), 1);
  await surface.locator('.papers [data-app="bank"]').click();
  await surface.locator(".phone .bank-card").waitFor();
  await surface.locator('.phone [data-app=""]').click();
  await app("luck");
  assert.equal(await note().catch(() => ""), "", "old news is gone");
  await page.waitForTimeout(180);
  await surface.locator('.phone [data-command="ticket"]').click();
  assert.ok((await note()).length > 5, "the draw tells its result");
  assert.ok(await surface.locator('.phone [data-command="ticket"]').isDisabled());
  await page.keyboard.press("Escape");
  assert.equal(await surface.locator(".phone-app").count(), 10);
  await page.keyboard.press("Escape");
  assert.equal(await surface.locator(".phone").count(), 0);
  assert.equal(await surface.evaluate(() => document.querySelector("#town-desk").inert), false);
  assert.equal(await surface.evaluate(() => document.activeElement?.id), "phone-open");
  // The view, and back to where the phone is.
  await open();
  await surface.locator("#town-watch").click();
  assert.ok(await surface.locator(".town-root.is-bare").count());
  await surface.locator("#watch-back").click();
  assert.equal(await surface.evaluate(() => document.activeElement?.id), "phone-open");
}

export async function townBrowser(page, surface, id, lang, out) {
  if (id !== "son-kasaba") return;
  await page.setViewportSize({ width: 1440, height: 900 });
  const key = SLOT,
    read = () => page.evaluate((k) => JSON.parse(localStorage.getItem(k)), key);
  await villageBrowser(page, surface, read, lang);
  await surface.locator('[data-screen="agenda"]').click();
  const original = await read();
  assert.equal(original.month, 1);
  assert.equal(original.used.length, 0);
  await surface.locator('[data-command="event:road:act"]').dblclick();
  let saved = await read();
  assert.equal(saved.budget, original.budget - 14000);
  assert.equal(saved.used.length, 1);
  assert.equal(saved.pending.length, 1);
  await page.waitForTimeout(180);
  await surface.locator('.town-nav [data-screen="center"]').click();
  await surface.locator('[data-command="civic:water"]').click();
  await page.waitForTimeout(180);
  await surface.locator('[data-command="civic:support"]').click();
  assert.equal((await read()).used.length, 3);
  assert.equal(await surface.locator('[data-command="civic:road"]').isDisabled(), false);
  await page.waitForTimeout(180);
  await surface.locator('[data-command="civic:road"]').click();
  assert.equal((await read()).used.length, 4);
  // Capacity may run into the stretch zone, never past it.
  assert.ok((await read()).capacityUsed <= (await read()).capacityMax + 3);
  // The day passes with the work: most of the crew's time is gone.
  await settled(surface, 1, "golden");
  await page.reload({ waitUntil: "networkidle" });
  surface = await (await page.locator("iframe").elementHandle()).contentFrame();
  assert.equal(await surface.locator(".slot-card").count(), 3);
  // The saved village itself stands behind the menu.
  await settled(surface, 1, "dusk");
  assert.equal(await surface.locator(".plate strong").innerText(), "DALIYARAK");
  await surface.locator("#menu-continue").click();
  assert.equal((await read()).used.length, 4);
  assert.equal((await read()).pending.length, 1);
  // On a slow device the second half of a double press arrives after the page has changed;
  // it was meant for this month and closes no other.
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 6 });
  await surface.locator("#town-advance").dblclick();
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 });
  assert.equal((await read()).month, 2);
  assert.equal((await read()).completedMonths, 1);
  // One night passes, then it is the next morning.
  await settled(surface, 1, "night");
  await settled(surface, 2, "morning");
  await page.waitForTimeout(180);
  await surface.locator("#town-advance").click();
  assert.equal((await read()).month, 3);
  assert.equal((await read()).pending.length, 0);
  assert.equal((await read()).openCases.filter((c) => c.id === "event-road").length, 1);
  // The village's people are in the phone's contacts.
  await surface.locator("#phone-open").click();
  await surface.locator('.phone-app[data-app="contacts"]').click();
  await surface.locator('.phone [data-app="contacts:cem"]').click();
  await page.waitForTimeout(180);
  await surface.locator('.phone [data-command="talk:cem"]').click();
  assert.ok((await read()).npcs.find((n) => n.id === "cem").memory.length);
  await surface.locator("[data-phone-close]").click();
  await phoneBrowser(page, surface, read);
  await surface.locator('[data-screen="groups"]').click();
  await page.waitForTimeout(180);
  await surface.locator('[data-command="coalition:workers:green"]').click();
  assert.equal((await read()).coalitions.length, 1);
  await page.waitForTimeout(180);
  await surface.locator("#town-advance").click();
  await surface.locator('.town-nav [data-screen="investors"]').click();
  await page.waitForTimeout(180);
  await surface.locator('[data-command="investor:hotel:negotiate"]').click();
  assert.equal((await read()).investors.find((i) => i.id === "hotel").negotiated, true);
  await page.waitForTimeout(180);
  await surface.locator("#town-advance").click();
  await surface.locator('.town-nav [data-screen="investors"]').click();
  await page.waitForTimeout(180);
  await surface.locator('[data-command="investor:hotel:accept"]').click();
  assert.equal((await read()).investors.find((i) => i.id === "hotel").status, "accepted");
  assert.equal(await surface.locator('[data-command="investor:hotel:accept"]').isDisabled(), true);
  await surface.locator('.town-nav [data-screen="center"]').click();
  await settled(surface, 5);
  await page.screenshot({ path: `${out}/son-kasaba-${lang}-desktop.png`, fullPage: false });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(700);
  await page.screenshot({ path: `${out}/son-kasaba-${lang}-mobile.png`, fullPage: false });
  await page.setViewportSize({ width: 1440, height: 900 });
  // A complete campaign through the same real month control, never a fixture tick.
  while (!(await read()).ended) {
    await page.waitForTimeout(160);
    await surface.locator("#town-advance").click();
  }
  saved = await read();
  assert.equal(saved.completedMonths, 24);
  assert.ok(saved.ending.id);
  assert.equal(saved.album.length, 25);
  assert.equal(await surface.locator("#town-advance").isDisabled(), true);
  assert.ok((await surface.locator(".final-file").innerText()).length > 100);
  await albumBrowser(surface, read);
  await filmBrowser(page, surface, lang, out);
  await surface.locator(".save-menu > summary").click();
  await surface.locator('[data-save-slot="2"]').click();
  const slot2 = await page.evaluate(() =>
    JSON.parse(localStorage.getItem("tariklab.nextwave.son-kasaba.slot2")),
  );
  assert.deepEqual(slot2.ending, saved.ending);
  assert.deepEqual(slot2.album, saved.album);
  // A save from before the album: it opens, and the next months are kept.
  await page.evaluate((k) => {
    const old = JSON.parse(localStorage.getItem(k));
    delete old.album;
    localStorage.setItem(k, JSON.stringify(old));
  }, "tariklab.nextwave.son-kasaba.slot2");
  await page.reload({ waitUntil: "networkidle" });
  surface = await (await page.locator("iframe").elementHandle()).contentFrame();
  await surface.locator("#menu-continue").click();
  assert.equal(await surface.locator("#town-advance").isDisabled(), true);
  await settled(surface, 25, "dusk");
  assert.ok((await view(surface)).shades > 90);
  await page.screenshot({ path: `${out}/son-kasaba-${lang}-final.png`, fullPage: false });
  if (lang === "tr") await worldBrowser(page, out);
}
