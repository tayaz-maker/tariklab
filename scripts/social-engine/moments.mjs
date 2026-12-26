// The moments a player feels: a die, a blow, a level gained, the end of a life. Each is played through the real page,
// and while it plays every animation on it is asked what it moves. Only transform and opacity may move (they cost the
// browser nothing but laying pictures over each other); and for whoever asked their device for less motion, nothing may.
import assert from "node:assert/strict";
import { join } from "node:path";

const se = (page, fn, arg) => page.evaluate(fn, arg);

/** What is moving inside the game just now, and by which properties. */
const moving = (page) =>
  se(page, () => {
    const props = new Set(),
      game = document.getElementById("game");
    let n = 0;
    for (const a of document.getAnimations()) {
      const el = a.effect?.target;
      if (!el || !game.contains(el) || a.playState !== "running") continue;
      n++;
      if (a.transitionProperty) props.add(a.transitionProperty);
      else for (const k of a.effect.getKeyframes()) for (const p of Object.keys(k)) if (!["offset", "computedOffset", "easing", "composite"].includes(p)) props.add(p);
    }
    return { n, props: [...props] };
  });

async function open(browser, base, size, reducedMotion) {
  const context = await browser.newContext({ ...size, reducedMotion }),
    page = await context.newPage(),
    errors = [];
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(String(e.message)));
  await page.goto(`${base}?qa=1`);
  await page.waitForFunction(() => window.__se, null, { timeout: 20000 });
  const hit = (q) => (size.hasTouch ? page.tap(q) : page.click(q));
  await hit("#new");
  await page.fill("#name", "Anlar");
  await hit("#quick");
  await page.waitForFunction(() => window.__se.world());
  await se(page, () => (window.__se.world().player.opening.since = -1e6));
  await page.waitForFunction(() => window.__se.world().player.opening.at === "");
  return { context, page, errors, hit };
}

export async function momentChecks(browser, base, out) {
  const seen = {};
  for (const [name, size, reduced] of [
    ["desk", { viewport: { width: 1280, height: 720 } }, "no-preference"],
    ["phone", { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }, "no-preference"],
    ["calm", { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }, "reduce"],
  ]) {
    const { context, page, errors, hit } = await open(browser, base, size, reduced),
      calm = reduced === "reduce",
      props = new Set();
    let most = 0;
    /** Look at what moves for a while. */
    const watch = async (ms) => {
      for (const until = Date.now() + ms; Date.now() < until; await page.waitForTimeout(30)) {
        const m = await moving(page);
        most = Math.max(most, m.n);
        for (const p of m.props) props.add(p);
      }
    };

    // ---- the die: Nuri amca's lease, read by someone who can read ----
    await se(page, () => {
      const w = window.__se.world(),
        n = w.npcs.find((q) => q.id === "nuri");
      Object.assign(w.player, { x: 24.5, y: 19, seat: null, sleepUntil: 0, hunger: 10, energy: 90 });
      w.player.rpg.attr.zihin = 10;
      w.toast = null;
      Object.assign(n, { hidden: null, x: 25.4, y: 19, path: [], pi: 0, goal: null, act: { type: "idle", until: window.__se.minute() + 240 } });
      for (const o of w.npcs) if (o !== n && !o.hidden && Math.hypot(o.x - 24.5, o.y - 19) < 4) o.x += 9;
    });
    await page.waitForFunction(() => window.__se.target()?.id === "nuri" && !document.querySelector("#prompt").hidden);
    await (size.hasTouch ? page.tap("#prompt") : page.keyboard.press("KeyE"));
    await page.waitForSelector('#talk-opts [data-opt="story:nuri1"]');
    // the box has its full size from the first letter: no button moves under a finger while the words appear
    await page.waitForFunction(() => !document.querySelector("#talk").getAnimations().length); // it has slid in
    const before = await page.locator("#talk-opts").boundingBox();
    await page.waitForTimeout(500);
    const after = await page.locator("#talk-opts").boundingBox();
    assert.ok(Math.abs(before.y - after.y) < 1, `${name}: the options stay where they are while the words are spelled out`);
    await hit('#talk-opts [data-opt="story:nuri1"]');
    await page.waitForSelector('#talk-opts [data-opt="pick:nuri1:sozlesme"]');
    await hit('#talk-opts [data-opt="pick:nuri1:sozlesme"]');
    await page.waitForSelector("#die:not([hidden])", { state: "attached" });
    if (calm) {
      assert.equal(await page.locator("#talk-cast").isVisible(), true, "a stationary die already has its verdict");
      assert.equal(await page.locator("#talk-text i").textContent(), "", "no hidden letters after a stationary die");
    }
    if (!calm) assert.equal(await se(page, () => document.querySelector("#talk-text span").textContent), "", `${name}: the words wait for the die`);
    await watch(500);
    await page.waitForSelector("#die.landed", { state: "attached", timeout: 4000 });
    const said = await se(page, () => ({ text: window.__se.world().convo.text, ok: document.querySelector("#die").classList.contains("ok") }));
    assert.equal(said.ok, /: tuttu/.test(said.text), `${name}: the die shows what was rolled`);
    const die = await page.locator("#die > canvas").first().boundingBox(),
      box = await page.locator("#talk").boundingBox();
    assert.ok(die.y > 0 && die.y + die.height <= box.y + 8 && die.x > 0 && die.x + die.width < size.viewport.width, `${name}: the die lies on the edge of the box, in full view`);
    await watch(300);
    await page.screenshot({ path: join(out, `moment-die-${name}.png`) });
    // a touch on the words finishes the sentence
    await hit("#talk-head, .talk-head");
    await page.waitForFunction(() => document.querySelector("#talk-text i").textContent === "", null, { timeout: 1500 });
    await hit('#talk-opts [data-opt="bye"]');
    await page.waitForSelector("#talk", { state: "hidden" });
    await page.waitForSelector("#die", { state: "hidden" });

    // ---- blows given and taken ----
    await se(page, () => {
      const p = window.__se.world().player;
      p.stats.saglik = 100;
      p.rpg.attr.beden = 7;
      window.__se.fight({ name: "Deneme", skill: 6 });
    });
    await page.waitForSelector("#panel .fight");
    for (let i = 0; i < 4 && !(await se(page, () => window.__se.world().fight?.done)); i++) {
      await hit('#panel .fight [data-move="vur"]');
      await watch(700);
    }
    await page.waitForTimeout(700);
    // when it has settled the bars show the truth
    const bars = await se(page, () => {
      const w = window.__se.world(),
        at = (q) => new DOMMatrix(getComputedStyle(document.querySelector(q)).transform).a;
      return { hp: at("#panel .bar.hp i"), want: Math.max(0, w.player.stats.saglik / 100), foe: at("#panel .bar.foe i"), foeWant: Math.max(0, w.fight.hp / w.fight.max) };
    });
    assert.ok(Math.abs(bars.hp - bars.want) < 0.01 && Math.abs(bars.foe - bars.foeWant) < 0.01, `${name}: the bars settle on the truth ${JSON.stringify(bars)}`);
    await page.screenshot({ path: join(out, `moment-fight-${name}.png`) });
    for (let i = 0; i < 60 && !(await se(page, () => window.__se.world().fight?.done)); i++) {
      await se(page, () => (window.__se.world().fight.hp = 1));
      await hit('#panel .fight [data-move="vur"]');
    }
    await hit('#panel [data-a="fightclose"]');
    await page.waitForSelector("#panel", { state: "hidden" });

    // ---- a level, then the book ----
    await se(page, () => {
      const r = window.__se.world().player.rpg;
      r.level++;
      r.points++;
    });
    await page.waitForSelector("#banner:not([hidden])");
    await watch(400);
    assert.match(await page.textContent("#banner"), /yetenek puanın/);
    await hit('.keys [data-key="KeyJ"]');
    await watch(350);
    await page.waitForSelector("#panel .book");
    await hit('#panel [data-a="close"]');

    // A last goal can pay a level at the same instant. The award must be readable alongside the chapter.
    await se(page, () => {
      const w = window.__se.world();
      w.player.rpg.level++;
      w.player.rpg.points++;
      w.toast = { text: "«Mahalleli» tamam", tick: w.tick };
    });
    await page.waitForSelector('#banner canvas[aria-label="MAHALLELİ"]');
    assert.match(await page.textContent("#banner"), /yetenek puanın/);

    // ---- the end: the picture closes, and only then the last page opens ----
    await se(page, () => (window.__se.world().over = "Deneme hayatı bitti."));
    await page.waitForFunction(() => document.body.classList.contains("dying"));
    await watch(calm ? 300 : 900);
    if (!calm) assert.ok(await page.locator("#panel").isHidden(), `${name}: the last page waits for the picture to close`);
    await page.waitForSelector('#panel [data-a="quit"]', { timeout: 8000 });
    await hit('#panel [data-a="quit"]');
    await page.waitForSelector("#title:not([hidden])");
    assert.equal(await se(page, () => document.body.classList.contains("dying")), false, "the title is in colour again");

    if (calm) assert.equal(most, 0, `less motion asked for, and still something moved: ${[...props]}`);
    else {
      assert.ok(most > 0, `${name}: the moments move`);
      assert.deepEqual([...props].filter((p) => p !== "transform" && p !== "opacity"), [], `${name}: only transform and opacity move`);
    }
    assert.deepEqual([...errors.filter((e) => !/404/.test(e)), ...(await se(page, () => window.__se.errors()))], [], `${name}: no errors`);
    seen[name] = { most, props: [...props] };
    await context.close();
  }
  return seen;
}
