// The phone's own examination, run by bot.mjs: on every screen of the game, at every size of phone, held either way,
// each thing a finger can press is at least 44 by 44 and can be got to, no box to type in is small enough to make the page
// zoom, and nothing spills off the side. Then the stick, taps on people and shop fronts, the map and the one-tap start are used
// the way a hand uses them.
import assert from "node:assert/strict";
import { join } from "node:path";

// the two in the middle are what Safari leaves of an SE and of an ordinary iPhone while its own bars are showing
/** A page that is turned has first to be told, and then to draw itself: WebKit takes a tenth of a second over a large one, and until then what is measured is the
 *  old picture in the new frame. From here on a new size is there when it is on the screen. */
export const turned = (page) => {
  const turn = page.setViewportSize.bind(page);
  page.setViewportSize = async (size) => {
    await turn(size);
    await page.evaluate(() => new Promise((r) => requestAnimationFrame(r))); // the turn is told before a picture is asked for, and the game asked first
  };
  return page;
};
export const SIZES = [[320, 568], [360, 740], [375, 553], [390, 664], [390, 844], [430, 932], [844, 390], [667, 375]];
const COUNTERS = "canta sir huy kedi kopek kulup parti secim emek bina hal mutfak tamirat hobi hayat suc pasaj atm banka kuyumcu ganyan tekel av kumar torbaci silah gece emlak ticaret ibadet nikah daire sahaf avukat karakol eczane keten kahve hamam muhtar halisaha tramvay kiralik galeri benzin kaporta garaj bulusma masa kutu rehin tefeci sandik giyim mobilya terzi berber saatci deniz sokhane amhane cicekci cesme agac amivar sikkale kangele motor gorus zula".split(" ");

/** A small game of the hand played with a finger, inside the page, a look and a touch at every frame. From outside, a machine that is busy with something
 *  else answers late, and a late finger is a bad musician. For page.evaluate: it is over when the game is. */
export const parmak = () => new Promise((done, lost) => {
  const held = [],
    end = performance.now() + 240000, // a machine that is busy draws four pictures a second, and a game counts by pictures
    touch = (i, down) => document.querySelector(`#panel [data-el="${i}"]`)?.dispatchEvent(new PointerEvent(down ? "pointerdown" : "pointerup", { bubbles: true, cancelable: true, pointerId: 40 + i, pointerType: "touch", isPrimary: true })),
    tick = () => {
      const q = window.__se.el();
      if (!q) return done();
      if (performance.now() > end) return lost(new Error("it goes on for ever"));
      const { tut, vur } = q.ister;
      for (let i = 0; i < q.keys.length; i++) {
        if (!!tut[i] !== !!held[i]) touch(i, (held[i] = !!tut[i]));
        if (!vur[i]) continue;
        touch(i, true);
        touch(i, false);
      }
      requestAnimationFrame(tick);
    };
  tick();
});

/** The same with the keys of a keyboard, as they reach the page, and for the same reason. */
export const tuslar = () => new Promise((done, lost) => {
  const held = [],
    end = performance.now() + 240000,
    key = (code, down) => (document.activeElement ?? document.body).dispatchEvent(new KeyboardEvent(down ? "keydown" : "keyup", { code, key: code, bubbles: true, cancelable: true })),
    tick = () => {
      const q = window.__se.el();
      if (!q) return done();
      if (performance.now() > end) return lost(new Error("it goes on for ever"));
      const { tut, vur } = q.ister;
      for (let i = 0; i < q.keys.length; i++) {
        if (!!tut[i] !== !!held[i]) key(q.keys[i], (held[i] = !!tut[i]));
        if (!vur[i]) continue;
        key(q.keys[i], true);
        key(q.keys[i], false);
      }
      requestAnimationFrame(tick);
    };
  tick();
});

/** Everything wrong with the page as it stands, once whatever is sliding in has arrived. */
export const audit = async () => {
  for (let i = 0; i < 5; i++) {
    void document.body.offsetWidth; // a class set a moment ago counts too: WebKit does not work its styles out by itself here
    const moving = document.getAnimations().filter((a) => Number.isFinite(a.effect?.getComputedTiming().endTime));
    if (!moving.length) break;
    await Promise.race([Promise.all(moving.map((a) => a.finished.catch(() => 0))), new Promise((ok) => setTimeout(ok, 2500))]);
  }
  const bad = [],
    seen = (e) => {
      const r = e.getBoundingClientRect(),
        s = getComputedStyle(e);
      return r.width > 0 && r.height > 0 && s.visibility !== "hidden" && Number(s.opacity) > 0 && s.pointerEvents !== "none";
    },
    name = (e) => `${e.tagName.toLowerCase()}${e.id ? `#${e.id}` : ""}${e.className && typeof e.className === "string" ? `.${e.className.split(" ")[0]}` : ""} "${(e.getAttribute("aria-label") || e.textContent || "").trim().slice(0, 24)}"`;
  for (const e of document.querySelectorAll("button, summary, a[href], select, input, [role=button]")) {
    if (!seen(e)) continue;
    const r = e.getBoundingClientRect();
    if (r.width < 43.9 || r.height < 43.9) bad.push(`${name(e)} is ${r.width.toFixed(1)}×${r.height.toFixed(1)}`);
    // below or above the screen it has to be in something that scrolls, and that has to be on the screen itself
    if (r.bottom > innerHeight + 1.5 || r.top < -1.5) {
      let box = e.parentElement;
      while (box && !(/auto|scroll/.test(getComputedStyle(box).overflowY) && box.scrollHeight > box.clientHeight + 1)) box = box.parentElement;
      const b = box?.getBoundingClientRect();
      if (!b || b.bottom > innerHeight + 1.5 || b.top < -1.5) bad.push(`${name(e)} cannot be reached (${Math.round(r.top)}…${Math.round(r.bottom)} of ${innerHeight})`);
    }
    if (/^(INPUT|SELECT)$/.test(e.tagName) && e.type !== "range" && parseFloat(getComputedStyle(e).fontSize) < 16) bad.push(`${name(e)} has ${getComputedStyle(e).fontSize} type`);
  }
  const wide = document.documentElement.scrollWidth;
  if (wide > innerWidth) bad.push(`the page is ${wide}px wide`);
  for (const e of document.querySelectorAll("#hud *, #panel *, #talk *, #title *, #photo *")) {
    if (!seen(e) || e.closest(".city-scroll") || e.closest(".toast")) continue;
    // a picture that fills its frame is cut by the frame: it is the frame that has to stay on the screen, and it is looked at like everything else
    if (e.parentElement.closest(".ringde")) continue;
    const r = e.getBoundingClientRect();
    if (r.left < -1 || r.right > innerWidth + 1) bad.push(`${name(e)} runs off the side (${Math.round(r.left)}…${Math.round(r.right)} of ${innerWidth})`);
  }
  // A long stop name can run into the next button even when the map sheet still fits.
  for (const box of document.querySelectorAll(".sheet, .creator-body, .talk, .place-row button")) if (seen(box) && box.scrollWidth > box.clientWidth + 1) {
    // and what it is that pushes
    const far = [...box.querySelectorAll("*")].filter((e) => e.getBoundingClientRect().right > box.getBoundingClientRect().left + box.clientWidth + 1).slice(-1)[0];
    bad.push(`${name(box)} scrolls sideways (${box.scrollWidth} of ${box.clientWidth}${far ? `, because of ${name(far)}` : ""})`);
  }
  // what says that something is missing stands in full above the buttons
  for (const e of document.querySelectorAll(".error")) {
    const after = e.nextElementSibling;
    if (!e.textContent.trim() || !after || !seen(e) || !seen(after)) continue;
    const words = document.createRange();
    words.selectNodeContents(e);
    const low = words.getBoundingClientRect().bottom,
      top = after.getBoundingClientRect().top;
    if (low > top + 1) bad.push(`${name(e)} runs under what follows it (${Math.round(low)} of ${Math.round(top)})`);
  }
  // what comes and goes over the street: the arrow keeps clear of what is being said, the name of a street clear of the cards
  if (document.body.hasAttribute("data-touch") && document.querySelector("#panel").hidden && document.querySelector("#talk").hidden) {
    const there = (q) => {
      const e = document.querySelector(q);
      if (!e || e.closest("[hidden]")) return null;
      const r = e.getBoundingClientRect(),
        s = getComputedStyle(e);
      return r.width > 0 && s.visibility !== "hidden" && Number(s.opacity) > 0.3 ? r : null;
    };
    for (const [a, b] of [["#way i", "#toast"], ["#way b", "#toast"], ["#way i", "#coach"], ["#way b", "#coach"], ...["#stops > :nth-child(1) canvas", "#stops > :nth-child(2) canvas"].flatMap((q) => ["#toast", "#coach", "#prompt", "#goal", "#need", "#ping", "#job", "#self", "#mini-open", "#hud .me", "#hud .clock", "#way i", "#stick .ring", ".keys"].map((k) => [q, k])), ["#stops > :nth-child(1) canvas", "#stops > :nth-child(2) canvas"], ...["#goal", "#job", "#need", "#ping", "#mini-open", "#hud .me", "#hud .clock"].map((q) => ["#area.show", q])]) {
      const r = there(a),
        s = there(b);
      if (r && s && Math.min(r.right, s.right) - Math.max(r.left, s.left) > 2 && Math.min(r.bottom, s.bottom) - Math.max(r.top, s.top) > 2) bad.push(`${a} and ${b} lie on top of each other`);
    }
  }
  return bad;
};

/** Open every note before the usual checks: a folded page could hide both the words and a sideways scroll. */
export const unfoldGuide = () => {
  const sheet = document.querySelector("#panel .sheet"),
    topics = [...sheet.querySelectorAll(".topic")],
    folded = topics.filter((q) => !q.open).length;
  for (const d of sheet.querySelectorAll("details")) d.open = true;
  return {
    folded,
    titles: new Set(topics.map((q) => q.querySelector("summary").textContent)).size,
    visible: topics.filter((q) => q.querySelector("p, .times")?.offsetHeight > 0).length,
  };
};

export async function phoneChecks(browser, base, out) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true }),
    page = turned(await ctx.newPage()),
    cdp = await ctx.newCDPSession(page).catch(() => null), // only Chromium has one
    errs = [];
  page.on("pageerror", (e) => errs.push(String(e.message)));
  page.on("console", (m) => m.type() === "error" && !/favicon|404/.test(m.text()) && errs.push(m.text()));
  const se = (fn, arg) => page.evaluate(fn, arg);
  await page.goto(`${base}?qa=1`);
  await page.waitForFunction(() => window.__se);
  const meta = await page.getAttribute('meta[name="viewport"]', "content");
  assert.match(meta, /viewport-fit=cover/);
  assert.doesNotMatch(meta, /user-scalable|maximum-scale/, "zooming the page is never blocked");
  let looked = 0;
  const problems = [];
  const look = async (label) => {
    await page.waitForTimeout(260); // let a pressed button spring back before it is measured
    for (const [width, height] of SIZES) {
      await page.setViewportSize({ width, height });
      await page.waitForTimeout(60);
      looked++;
      for (const b of await se(audit)) problems.push(`${label} at ${width}×${height}: ${b}`);
    }
    await page.setViewportSize({ width: 390, height: 844 });
  };

  // ---- every screen, at every size ----
  await look("title");
  await page.tap("#new");
  await look("creator: name");
  await page.fill("#name", "Dokun");
  await page.tap("#rpg-roll");
  await look("creator: summary");
  for (const step of ["points", "traits", "past", "face"]) {
    await page.tap("#creator-back");
    await look(`creator: ${step}`);
    if (step !== "traits") continue;
    // one trait too few: the page says so, in words that can be read
    await page.locator('#traits [aria-pressed="true"]').first().tap();
    await page.tap("#creator-next");
    assert.ok((await page.textContent("#creator-error")).length > 5, "the creator says what is missing");
    await look("creator: a trait is missing");
    await page.locator('#traits [aria-pressed="false"]').first().tap();
  }
  await page.screenshot({ path: join(out, "phone-creator.png") });
  await page.tap("#creator-back");
  // one tap and the player is in the street
  await page.tap("#quick");
  await page.waitForFunction(() => window.__se.world());
  assert.equal(await se(() => window.__se.world().player.name), "Dokun", "the quick start keeps the name that was typed");
  await look("first steps");
  // a goal out of sight below, and three lines being said right there
  await se(() => {
    const w = window.__se.world();
    w.toast = { text: "Kapının kilidi değişmiş. Kira borcun icrada; eşyaların kutularla bodrum kata indi. Orası ayda yedi yüz elli.", tick: w.tick };
  });
  await look("something said on the way");
  // the landlady comes to the door by herself, and wants an answer
  await page.waitForSelector("#talk:not([hidden])", { timeout: 20000 });
  await page.waitForTimeout(3500);
  await look("the landlady at the door");
  await page.locator("#talk-opts button").first().tap();
  await page.locator("#talk-opts button").last().tap();
  await page.waitForSelector("#talk", { state: "hidden" });
  await look("an errand in hand");
  await se(() => (window.__se.world().player.opening.since = -1e6));
  await page.waitForFunction(() => window.__se.world().player.opening.at === "");
  await se(() => {
    const p = window.__se.world().player;
    p.x = 20.5;
    p.y = 16.5;
    p.money = 1234567.5; // a rich, tired player with everything on show
    p.rpg.points = 3;
    p.hunger = 97;
    p.law.heat = 60;
    p.fish = 7;
    p.rent.owed = 1100;
  });
  await page.waitForTimeout(500);
  await look("street");
  await page.screenshot({ path: join(out, "phone-street.png") });
  for (const tab of ["goals", "self", "skills", "stories", "bag", "life", "people", "log", "gazete", "raf"]) {
    await se((t) => window.__se.open("journal", t), tab);
    await look(`notebook: ${tab}`);
  }
  for (const name of ["pause", "help", "saves", "map", ...COUNTERS.map((c) => `svc:${c}`)]) {
    if (!(await se((n) => window.__se.open(n), name))) continue;
    await look(name);
    if (name === "help") {
      await page.tap("#panel .chapter > summary");
      await page.tap("#panel .chapter[open] .topic > summary");
      assert.ok(await page.locator("#panel .chapter .topic[open] p").first().isVisible());
      const guide = await se(unfoldGuide);
      assert.equal(await page.locator("#panel .guide h2").innerText(), "Nasıl oynanır");
      const headings = page.locator("#panel .guide .topic > summary > h3");
      assert.deepEqual((await headings.allTextContents()).sort(), ["Geçim", "Hareket", "Komşuluk"]);
      for (const heading of await headings.all()) assert.ok(await heading.isVisible());
      assert.ok(guide.folded >= 75 && guide.titles >= 77 && guide.visible === guide.titles, JSON.stringify(guide));
      await look("help, fully open");
    }
  }
  await page.tap("#panel .x");
  await se(() => window.__se.fight({ name: "Uzun İsimli Sarhoş Herif", skill: 3 }));
  await page.waitForSelector("#panel > .fight");
  await look("fight");
  await se(() => {
    const w = window.__se.world();
    w.fight.done = "kacti";
  });
  await se(() => window.__se.open("fight"));
  await page.tap('[data-a="fightclose"]');
  await se(() => window.__se.open("photo"));
  await look("photograph");
  await page.tap("#photo-exit");
  assert.deepEqual(problems, [], `every target is 44×44 and nothing spills (${looked} looks)`);

  // ---- the stick: it steers, it stops, pushed to the end it runs ----
  await se(() => {
    const w = window.__se.world(),
      p = w.player;
    p.x = 26.5;
    p.y = 22.5;
    p.law.heat = p.hunger = 0;
    p.energy = 90;
  });
  const at = () => se(() => { const p = window.__se.world().player; return { x: p.x, y: p.y, run: p.run, moving: p.moving }; });
  const ring = await page.locator("#stick .ring").boundingBox(),
    cx = ring.x + ring.width / 2,
    cy = ring.y + ring.height / 2;
  // a finger that stays down: the browser's own in Chromium, and elsewhere the events a browser makes of one
  const touch = (type, x = 0, y = 0) =>
    cdp
      ? cdp.send("Input.dispatchTouchEvent", { type, touchPoints: type === "touchEnd" ? [] : [{ x, y, id: 1 }] })
      : se(([type, x, y]) => {
          if (type === "touchStart") window.__under = document.elementFromPoint(x, y);
          window.__under.dispatchEvent(new PointerEvent({ touchStart: "pointerdown", touchMove: "pointermove", touchEnd: "pointerup" }[type], { pointerId: 9, pointerType: "touch", isPrimary: true, clientX: x, clientY: y, bubbles: true, cancelable: true }));
        }, [type, x, y]);
  let a = await at();
  await touch("touchStart", cx, cy);
  await touch("touchMove", cx + 24, cy);
  await touch("touchMove", cx + 40, cy);
  await page.waitForTimeout(700);
  let b = await at();
  assert.ok(b.x > a.x + 0.8 && Math.abs(b.y - a.y) < 0.05, `the stick pushed right walks straight right (${JSON.stringify([a, b])})`);
  assert.equal(b.run, false, "a short push walks");
  await touch("touchMove", cx + 80, cy);
  await page.waitForTimeout(200);
  assert.equal((await at()).run, true, "a full push runs");
  await touch("touchEnd");
  await page.waitForTimeout(200);
  a = await at();
  await page.waitForTimeout(400);
  b = await at();
  assert.ok(Math.hypot(b.x - a.x, b.y - a.y) < 0.02, "letting go stops");

  // ---- a tap on a person walks up and opens the conversation ----
  const who = await se(() => {
    const w = window.__se.world(),
      n = w.npcs.find((q) => !q.hidden && q.pi >= q.path.length && q.x > 18 && q.x < 40 && q.y > 13 && q.y < 24) ?? w.npcs.find((q) => q.id === "ilyas");
    n.hidden = null;
    n.act = { type: "idle", until: window.__se.minute() + 40 }; // standing about, not on the way somewhere
    n.x = 27.5; n.y = 21.5; n.path = []; n.pi = 0;
    w.player.x = 24.5; w.player.y = 21.5;
    return { id: n.id, x: n.x, y: n.y };
  });
  await page.waitForTimeout(900);
  // (neighbours have lives of their own: look where this one is at the moment of the tap)
  const spot = await se((id) => {
    const n = window.__se.world().npcs.find((q) => q.id === id);
    return window.__se.toScreen(n.x, n.y);
  }, who.id);
  await page.touchscreen.tap(spot[0], spot[1] - 34);
  await page.waitForSelector("#talk:not([hidden])", { timeout: 9000 });
  await look("conversation");
  assert.deepEqual(problems, [], "a conversation fits every phone");
  await page.locator("#talk-opts button").last().tap();
  await page.waitForSelector("#talk", { state: "hidden" });

  // ---- a tap on a shop's front goes in at its door ----
  await se(() => {
    const p = window.__se.world().player;
    p.x = 24.5;
    p.y = 11.5;
  });
  await page.waitForTimeout(700);
  // (the corner map opens the big one; indoors it makes room for the room, and the bar's button does the same)
  await page.tap("#mini-open");
  await page.waitForSelector("#city");
  await page.screenshot({ path: join(out, "phone-map.png") });
  await page.tap("#panel .x");
  await page.waitForTimeout(300);
  // (a tap on somebody walking past the window is a tap on them, as it should be: clear the pavement for this one)
  await se(() => {
    const w = window.__se.world();
    for (const n of w.npcs) if (!n.hidden && n.y > 9 && Math.hypot(n.x - 23.2, n.y - 9.5) < 8) Object.assign(n, { x: n.x + 15, path: [], pi: 0, goal: null, act: { type: "idle", until: window.__se.minute() + 20 } });
  });
  const front = await se(() => window.__se.toScreen(23.2, 8.7));
  await page.touchscreen.tap(front[0], front[1]);
  await page.waitForFunction(() => window.__se.venue() === "bakkal", null, { timeout: 9000 });

  // ---- a place on the map is somewhere to walk ----
  await page.waitForTimeout(400);
  await page.tap('.keys button[data-key="KeyM"]');
  await page.waitForSelector("#city");
  await page.locator('[data-place="cay"]').tap();
  await se(() => window.__se.speed(4));
  // on the way there the big button stops the walk, whoever and whatever is walked past
  await page.waitForTimeout(400);
  const offered = await se(async () => {
    const verbs = new Set();
    for (let i = 0; i < 1200 && window.__se.venue() !== "cay"; i++) {
      verbs.add(document.querySelector("#prompt b")?.textContent ?? "");
      await new Promise((ok) => setTimeout(ok, 25));
    }
    return [...verbs];
  });
  await page.waitForFunction(() => window.__se.venue() === "cay", null, { timeout: 30000 });
  assert.deepEqual(offered, ["Dur"], "nothing takes the big button over during a walk");
  await se(() => window.__se.speed(1));
  assert.deepEqual([...errs, ...(await se(() => window.__se.errors()))], [], "no errors on a phone");
  await ctx.close();
  return { looks: looked, sizes: SIZES.length };
}

/** Everything the checks have found and only written down: `problems` is what the eye saw on a page, `errors` what the page itself said. */
export const found = (checks) => Object.entries(checks).flatMap(([name, r]) => (r && typeof r === "object" ? [...(r.problems ?? []), ...(r.errors ?? []), ...(r.errs ?? [])].map((q) => `${name}: ${q}`) : []));
