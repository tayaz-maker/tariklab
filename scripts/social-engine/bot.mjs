// Browser acceptance for the SOCIAL ENGINE rebuild: an automated player that uses the real
// page — real key presses, real clicks on the conversation buttons — and fails on any
// console error. Start scripts/social-engine/serve.mjs first.
import { chromium } from "playwright";
import assert from "node:assert/strict";
import { found, phoneChecks } from "./phone.mjs";
import { eyesOnly } from "./eyes.mjs";
import { momentChecks } from "./moments.mjs";
import { roadChecks } from "./road.mjs";
import { flatChecks } from "./flat.mjs";
import { careerChecks } from "./career.mjs";
import { schoolChecks } from "./school.mjs";
import { estateChecks } from "./estate.mjs";
import { familyChecks } from "./family.mjs";
import { kidChecks } from "./kids.mjs";
import { yearChecks } from "./years.mjs";
import { duesChecks } from "./dues.mjs";
import { billChecks } from "./bills.mjs";
import { dayChecks } from "./days.mjs";
import { chaseChecks } from "./chase.mjs";
import { caperChecks } from "./caper.mjs";
import { wardChecks } from "./ward.mjs";
import { nizamChecks } from "./nizam.mjs";
import { habitChecks } from "./habit.mjs";
import { fateChecks } from "./fate.mjs";
import { taniChecks } from "./tani.mjs";
import { fameChecks } from "./fame.mjs";
import { damaChecks } from "./dama.mjs";
import { quarterChecks } from "./quarter.mjs";
import { binaChecks } from "./bina.mjs";
import { kartChecks } from "./kart.mjs";
import { kopekChecks } from "./kopek.mjs";
import { meclisChecks } from "./meclis.mjs";
import { sokakChecks } from "./sokak.mjs";
import { halChecks } from "./hal.mjs";
import { aksamChecks } from "./aksam.mjs";
import { disChecks } from "./dis.mjs";
import { yolChecks } from "./yol.mjs";
import { donemChecks } from "./donem.mjs";
import { cakisChecks, edebChecks } from "./edebiyat.mjs";
import { vefaChecks } from "./vefa.mjs";
import { zanaatChecks } from "./zanaat.mjs";
import { heirChecks } from "./heir.mjs";
import { shopChecks } from "./shop.mjs";
import { crewChecks } from "./crew.mjs";
import { eldenChecks } from "./elden.mjs";
import { shareChecks } from "./share.mjs";
import { slowChecks } from "./slow.mjs";
import { saveChecks } from "./saves.mjs";
import { timeChecks } from "./time.mjs";
import { interruptionChecks } from "./interruptions.mjs";
import { vatandasChecks } from "./evatandas.mjs";
import { semtlerChecks } from "./semtler.mjs";
import { tasinmaChecks } from "./tasinma.mjs";
import { kayipChecks } from "./kayip.mjs";
import { uzakChecks } from "./uzak.mjs";
import { karakolChecks } from "./karakol.mjs";
import { subeChecks } from "./sube.mjs";
import { worstMust } from "./worst.mjs";
import { mkdirSync, writeFileSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const base = process.env.SE_URL || "http://127.0.0.1:8098/games/social-engine/index.html";
const out = process.env.SE_OUT || join(tmpdir(), "social-engine-bot");
mkdirSync(out, { recursive: true });
const report = { startedAt: new Date().toISOString(), viewports: [], conversations: [], venues: [], checks: {}, errors: [] };
const exe = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH;
const browser = await chromium.launch({ headless: true, ...(exe ? { executablePath: exe } : {}) });

async function open(width, height) {
  const context = await browser.newContext({ viewport: { width, height } });
  const page = await context.newPage();
  const errors = [];
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(String(e.message)));
  await page.goto(`${base}?qa=1`);
  await page.waitForFunction(() => window.__se, null, { timeout: 20000 });
  return { context, page, errors };
}
async function newGame(page, name = "Deniz") {
  await page.click("#new");
  // the creator goes a step at a time and will not go on until the step is answered: a name…
  await page.click("#creator-next");
  assert.match(await page.textContent("#creator-error"), /Adın/);
  await page.fill("#name", name);
  // …and who they are: asked, because the army will
  const sex = page.locator('#sex button[data-sex="e"]');
  await sex.click();
  assert.equal(await sex.getAttribute("aria-pressed"), "true", "the answer shows");
  await page.click('#sex button[data-sex="k"]');
  assert.equal(await sex.getAttribute("aria-pressed"), "false", "and can be changed");
  await page.click("#creator-next"); // …a face…
  await page.click('.swatches[data-k="top"] button >> nth=3');
  await page.click("#creator-next"); // …a past…
  await page.click("#creator-next"); // …two traits…
  await page.click("#creator-next");
  assert.match(await page.textContent("#creator-error"), /huy/);
  await page.click("#traits button >> nth=0");
  await page.click("#traits button >> nth=4");
  await page.click("#creator-next"); // …and every free point spent
  await page.click("#creator-next");
  assert.match(await page.textContent("#creator-error"), /puan/);
  for (let i = 0; i < 6; i++) {
    const plus = page.locator('#attrs button[data-d="1"]:not([disabled])').first();
    if (!(await plus.count())) break;
    await plus.click();
  }
  assert.match(await page.textContent("#free-left"), /^0 puan/);
  await page.click("#creator-next");
  assert.match(await page.textContent("#creator-sum"), new RegExp(name));
  await page.click("#start");
  await page.waitForSelector("#hud:not([hidden])");
  await page.waitForFunction(() => window.__se.world());
  await ordinaryDay(page);
}
/** The first morning (somebody at the door, an errand, an envelope) has a player of its own in eyes.mjs; elsewhere it is
 * sent on its way, so that everybody goes about an ordinary day. */
async function ordinaryDay(page) {
  await se(page, () => (window.__se.world().player.opening.since = -1e6));
  await page.waitForFunction(() => window.__se.world().player.opening.at === "");
}
const se = (page, fn, arg) => page.evaluate(fn, arg);
const state = (page) =>
  se(page, () => {
    const w = window.__se.world(),
      p = w.player;
    return { x: p.x, y: p.y, money: p.money, met: Object.keys(p.met), minute: window.__se.minute(), venue: window.__se.venue(), name: p.name };
  });
async function go(page, x, y, ms = 30000) {
  await se(page, ([gx, gy]) => window.__se.goto(gx, gy), [x, y]);
  await page.waitForFunction(() => window.__se.arrived(), null, { timeout: ms });
}

try {
  // ---- 1. three desktop widths: it starts, it draws, nothing errors -------------------------
  for (const [w, h] of [[1280, 720], [1440, 900], [1920, 1080]]) {
    const { context, page, errors } = await open(w, h);
    assert.match(await page.textContent("h1"), /SOCIAL/);
    await page.screenshot({ path: join(out, `title-${w}.png`) });
    await newGame(page);
    await page.waitForTimeout(2500);
    // pixel art: at rest a picture pixel is a whole number of the screen's, and almost every one of them is one flat
    // colour (the few that are not lie under lettering)
    const grid = await se(page, () => {
      const g = window.__se.grid(),
        c = document.getElementById("view"),
        d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data;
      let flat = 0,
        all = 0;
      for (let y = g.y; y + g.k <= c.height; y += g.k)
        for (let x = g.x; x + g.k <= c.width; x += g.k) {
          const o = (y * c.width + x) * 4;
          let same = true;
          for (let j = 0; j < g.k && same; j++)
            for (let i = 0; i < g.k; i++) {
              const q = ((y + j) * c.width + x + i) * 4;
              if (d[q] !== d[o] || d[q + 1] !== d[o + 1] || d[q + 2] !== d[o + 2]) {
                same = false;
                break;
              }
            }
          all++;
          if (same) flat++;
        }
      return { k: g.k, flat: flat / all };
    });
    assert.ok(Number.isInteger(grid.k) && grid.k >= 2, `a picture pixel is a whole number of screen pixels (${grid.k})`);
    assert.ok(grid.flat > 0.985, `the picture keeps its pixels at ${w}px (${(grid.flat * 100).toFixed(1)}% flat)`);
    // out on the main street: people, shops, the tram line
    await se(page, () => {
      const p = window.__se.world().player;
      p.x = 24.5;
      p.y = 11.3;
    });
    await page.waitForTimeout(1500);
    const layout = await se(page, () => {
      const off = [...document.querySelectorAll("#hud .card, #hud .keys, #hud .feed, #hud .zoom")].filter((e) => {
        const r = e.getBoundingClientRect();
        return r.width > 0 && (r.left < 0 || r.top < 0 || r.right > innerWidth || r.bottom > innerHeight);
      }).length;
      const c = document.getElementById("view");
      const px = c.getContext("2d").getImageData(0, 0, c.width, c.height).data;
      const seen = new Set();
      for (let i = 0; i < px.length; i += 4 * 997) seen.add((px[i] << 16) | (px[i + 1] << 8) | px[i + 2]);
      return { off, colours: seen.size, scroll: document.documentElement.scrollWidth > innerWidth };
    });
    await page.screenshot({ path: join(out, `play-${w}.png`) });
    const pageErrors = await se(page, () => window.__se.errors());
    report.viewports.push({ width: w, height: h, ...layout, errors: [...errors, ...pageErrors] });
    assert.equal(layout.off, 0, `HUD stays on screen at ${w}px`);
    assert.equal(layout.scroll, false, `no horizontal scroll at ${w}px`);
    assert.ok(layout.colours > 200, `the scene is actually painted at ${w}px (${layout.colours} colours sampled)`);
    assert.deepEqual([...errors, ...pageErrors], [], `no console errors at ${w}px`);
    await context.close();
  }

  // ---- 2. a play session at 1440 -------------------------------------------------------------
  const { context, page, errors } = await open(1440, 900);
  await newGame(page, "Tarık");
  let s0 = await state(page);
  assert.equal(s0.venue, "marti");
  // real keys: D goes right on screen, A goes left
  await page.keyboard.down("KeyD");
  await page.waitForTimeout(500);
  await page.keyboard.up("KeyD");
  let s1 = await state(page);
  assert.ok(s1.x - s1.y > s0.x - s0.y + 0.3, "D moves the player to the right of the screen");
  await page.keyboard.down("KeyA");
  await page.waitForTimeout(500);
  await page.keyboard.up("KeyA");
  s0 = await state(page);
  assert.ok(s0.x - s0.y < s1.x - s1.y - 0.3, "A moves the player to the left of the screen");
  report.checks.keyboard = true;

  // ---- zoom: the + and − keys, the buttons beside the map and the wheel; the choice is kept ----
  {
    const goal = () => se(page, () => window.__se.zoom().goal);
    const at = await state(page);
    assert.equal(await goal(), 1, "a new player starts at the normal zoom");
    await page.keyboard.press("Equal"); // "=" on this layout; the game takes + and = alike
    assert.ok(Math.abs((await goal()) - 1.15) < 1e-6, "+ zooms in");
    await page.keyboard.press("Minus");
    await page.keyboard.press("Minus");
    assert.ok(Math.abs((await goal()) - 1 / 1.15) < 1e-6, "− zooms out");
    await page.click('#zoom [data-z="in"]');
    await page.click('#zoom [data-z="in"]');
    assert.ok(Math.abs((await goal()) - 1.15) < 1e-6, "the buttons zoom too");
    for (let i = 0; i < 30; i++) await page.click('#zoom [data-z="in"]');
    assert.equal(await goal(), 2, "zoom in stops at its limit");
    await page.mouse.move(700, 420);
    await page.mouse.wheel(0, 100);
    const wheeled = await goal();
    assert.ok(wheeled < 2 && wheeled > 1.6, `a wheel notch zooms out a step (${wheeled})`);
    await page.waitForTimeout(400);
    const eased = await se(page, () => window.__se.zoom());
    assert.ok(Math.abs(eased.user - eased.goal) < 0.02, "the camera eases to the chosen zoom");
    assert.equal(Number(await se(page, () => localStorage.getItem("tariklab.social-engine.zoom"))).toFixed(2), wheeled.toFixed(2), "the zoom is kept on this device");
    await page.keyboard.press("Digit0");
    assert.equal(await goal(), 1, "0 goes back to the normal zoom");
    const after = await state(page);
    assert.ok(Math.hypot(after.x - at.x, after.y - at.y) < 0.05, "zooming does not move the player");
    report.checks.zoom = true;
  }

  // ---- sound: made in the browser, starts with the player's first input, and has an off switch ----
  {
    const fresh = await open(900, 600);
    assert.deepEqual(await se(fresh.page, () => window.__se.sound()), { on: true, state: "none", music: true, mood: "day" }, "no audio context exists before the player does anything");
    await fresh.context.close();
    const first = await se(page, () => window.__se.sound());
    assert.equal(first.on, true);
    assert.notEqual(first.state, "none", "sound starts once the player has clicked or pressed a key");
    await page.keyboard.press("Escape"); // the pause menu
    await page.waitForSelector('#panel [data-a="sound"]');
    await page.click('#panel [data-a="sound"]');
    assert.equal((await se(page, () => window.__se.sound())).on, false, "the pause menu switches sound off");
    assert.equal(await se(page, () => localStorage.getItem("tariklab.social-engine.sound")), "off", "the choice is remembered");
    assert.match(await page.textContent('#panel [data-a="sound"]'), /Ses: kapalı/);
    await page.click('#panel [data-a="sound"]');
    assert.equal((await se(page, () => window.__se.sound())).on, true, "and back on");
    // the score has its own switch, remembered apart from the sound
    await page.click('#panel [data-a="music"]');
    assert.equal((await se(page, () => window.__se.sound())).music, false, "the pause menu switches the music off");
    assert.equal(await se(page, () => localStorage.getItem("tariklab.social-engine.music")), "off");
    assert.match(await page.textContent('#panel [data-a="music"]'), /Müzik: kapalı/);
    await page.click('#panel [data-a="music"]');
    assert.equal((await se(page, () => window.__se.sound())).music, true, "and back on");
    await page.click('#panel [data-a="close"]');
    report.checks.sound = true;
  }

  await se(page, () => window.__se.speed(4));
  // ---- venues: walk in through the door and back out ----------------------------------------
  for (const [id, inside] of [["bakkal", [24.5, 6.5]], ["lokanta", [34.5, 6.5]], ["cay", [5.5, 16.5]], ["marti", [11.5, 6.5]]]) {
    await go(page, 20.5, 16.5);
    assert.equal((await state(page)).venue, null, `outside before ${id}`);
    await go(page, inside[0], inside[1]);
    const entered = (await state(page)).venue === id;
    await page.waitForTimeout(350);
    if (id === "cay") await page.screenshot({ path: join(out, "interior-cay.png") });
    await go(page, 20.5, 16.5);
    const left = (await state(page)).venue === null;
    report.venues.push({ id, entered, left });
    assert.ok(entered && left, `${id}: entered ${entered}, left ${left}`);
  }

  // ---- buy a tea from the tea man with real clicks -------------------------------------------
  const teaMan = () =>
    se(page, () => {
      const n = window.__se.world().npcs.find((x) => x.act.type === "work" && x.act.spot === "w.cay" && !x.hidden && x.pi >= x.path.length);
      return n ? n.id : null;
    });
  await page.waitForFunction(() => window.__se.world().npcs.some((x) => x.act.type === "work" && x.act.spot === "w.cay" && !x.hidden && x.pi >= x.path.length), null, { timeout: 60000 });
  const vendor = await teaMan();
  // stand at the counter until the prompt is for the tea man himself and not a customer at the
  // next table: closest to him first, and round again if someone is in the way for a moment.
  // A customer can also step in between seeing the prompt and pressing E: then say goodbye and try again.
  let before = 0;
  for (let attempt = 0; attempt < 6; attempt++) {
    counter: for (let round = 0; round < 24; round++) {
      for (const [x, y] of [[4.1, 15.9], [4.1, 15.6], [4.2, 16.2], [4.4, 15.5]]) {
        await go(page, x, y);
        if ((await se(page, () => window.__se.target()))?.id === vendor) break counter;
      }
      await page.waitForTimeout(800);
    }
    assert.equal((await se(page, () => window.__se.target()))?.id, vendor, "the tea man is in reach at his counter");
    before = (await state(page)).money;
    await page.keyboard.press("KeyE");
    await page.waitForSelector("#talk:not([hidden])");
    if ((await se(page, () => window.__se.world().convo?.npc)) === vendor) break;
    await page.keyboard.press("Escape");
    await page.waitForSelector("#talk", { state: "hidden" });
  }
  assert.equal(await se(page, () => window.__se.world().convo?.npc), vendor, "talking to the tea man himself");
  const who = await page.textContent("#talk-name");
  // what the button says is what is paid: a lira and a half, give or take what the street asks that day (sim/work/errands.ts: priceFor)
  const asked = Number(/₺(\d+(?:,\d\d)?)/.exec(await page.textContent('#talk-opts [data-opt="buy:cay"]'))[1].replace(",", "."));
  assert.ok(asked >= 1.25 && asked <= 1.75, `a glass of tea costs ₺${asked} in 2017`);
  await page.click('#talk-opts [data-opt="buy:cay"]');
  await page.waitForTimeout(300);
  assert.equal((await state(page)).money, before - asked, `tea bought from ${who} at the price on the button`);
  assert.match(await page.textContent("#date"), /2017/, "the HUD shows the calendar date");

  // ---- ask him for work, carry the parcel to whoever he names, get paid ----------------------
  let errand = null;
  for (let tries = 0; tries < 8 && !errand; tries++) {
    await page.click('#talk-opts [data-opt="job"]');
    await page.waitForTimeout(250);
    errand = await se(page, () => window.__se.world().player.errand);
    if (!errand) await page.waitForTimeout(1500); // nobody is settled anywhere yet; ask again shortly
  }
  assert.ok(errand, "the tea man has an errand to give");
  // the errand takes the goal's place on the card (or a card of its own while its recipient is indoors), with its pay
  await page.waitForFunction(() => /götür/.test(["goal", "job"].filter((id) => !document.getElementById(id).hidden).map((id) => document.getElementById(id).textContent).join(" ")), null, { timeout: 3000 });
  const slip = await se(page, () => ["goal", "job"].filter((id) => !document.getElementById(id).hidden).map((id) => document.getElementById(id).textContent).join(" "));
  assert.match(slip, /götür/, "the errand is shown on the HUD");
  assert.ok(slip.includes("₺"), "with what it pays");
  await page.click('#talk-opts [data-opt="bye"]');
  await page.waitForSelector("#talk", { state: "hidden" });
  report.checks.tea = who;
  const purse = (await state(page)).money;
  const until = Date.now() + 300000;
  let handed = false;
  while (!handed && Date.now() < until) {
    const pos = await se(page, (id) => {
      const n = window.__se.world().npcs.find((x) => x.id === id);
      return n.hidden ? null : [n.x, n.y];
    }, errand.to);
    if (!pos) {
      await page.waitForTimeout(400);
      continue;
    }
    await se(page, ([x, y]) => window.__se.goto(x, y), pos);
    await page.waitForTimeout(150);
    // as in the conversation round below: look and press in one step inside the page
    const opened = await se(page, (id) => {
      if (window.__se.target()?.id !== id) return null;
      const w = window.__se.world();
      window.__se.goto(w.player.x, w.player.y);
      document.dispatchEvent(new KeyboardEvent("keydown", { code: "KeyE", key: "e", bubbles: true }));
      return w.convo?.npc ?? "";
    }, errand.to);
    if (opened === null) continue;
    assert.equal(opened, errand.to, "the recipient answers when hailed");
    await page.waitForSelector("#talk:not([hidden])", { timeout: 15000 });
    await page.click('#talk-opts [data-opt="give"]', { timeout: 15000 });
    await page.waitForTimeout(250);
    handed = true;
    await page.click('#talk-opts [data-opt="bye"]', { timeout: 15000 });
    await page.waitForSelector("#talk", { state: "hidden", timeout: 30000 });
  }
  assert.ok(handed, `the parcel reached ${errand.to}`);
  assert.equal((await state(page)).money, purse + errand.pay, "the errand paid what was promised");
  assert.equal(await se(page, () => window.__se.world().player.errand), null);
  report.checks.errand = { to: errand.to, pay: errand.pay };

  // ---- cast a line from a free spot on the quay and land a fish ------------------------------
  const quay = await se(page, () => {
    const w = window.__se.world();
    return [["fish0", 5.5], ["fish1", 9.5], ["fish3", 20.5], ["fish4", 33.5], ["fish5", 39.5], ["fish2", 15.5]].find(([k]) => !w.spots[k]);
  });
  assert.ok(quay, "there is a free place to fish");
  for (const dy of [26.45, 26.3, 26.55]) {
    await go(page, quay[1], dy);
    if ((await se(page, () => window.__se.target()))?.kind === "fish") break;
  }
  assert.equal((await se(page, () => window.__se.target()))?.kind, "fish", "the quay offers a place to cast");
  await page.keyboard.press("KeyE");
  await se(page, () => window.__se.speed(12));
  await page.waitForFunction(() => window.__se.world().player.fish >= 1, null, { timeout: 90000 });
  await se(page, () => window.__se.speed(4));
  await page.screenshot({ path: join(out, "fishing.png") });
  await page.keyboard.press("KeyE");
  assert.equal(await se(page, () => window.__se.world().player.seat), null, "E reels the line back in");
  report.checks.fish = await se(page, () => window.__se.world().player.fish);

  // ---- the cash machine on the quay: pay in, see it in the account, take it out again ------------
  for (const [x, y] of [[30.5, 25.4], [30.4, 25.6], [30.7, 25.5]]) {
    await go(page, x, y);
    if ((await se(page, () => window.__se.target()))?.id === "atm") break;
  }
  assert.equal((await se(page, () => window.__se.target()))?.id, "atm", "the cash machine is offered when standing at it");
  await page.keyboard.press("KeyE");
  await page.waitForSelector("#svc-amount");
  const pocket = (await state(page)).money;
  await page.fill("#svc-amount", "20");
  await page.click('#panel [data-svc="yatir"]');
  assert.equal(await se(page, () => window.__se.world().player.fin.bank), 20, "twenty lira reached the account");
  assert.equal((await state(page)).money, pocket - 20);
  await page.fill("#svc-amount", "7,50");
  await page.click('#panel [data-svc="cek"]');
  assert.equal(await se(page, () => window.__se.world().player.fin.bank), 12.5, "an amount typed with a comma is understood");
  await page.screenshot({ path: join(out, "atm.png") });
  await page.click('#panel [data-a="close"]');
  await page.waitForSelector("#panel", { state: "hidden" });
  report.checks.atm = true;

  // ---- the arcade: every counter opens, the off-licence sells, the pocket shows it ---------------
  await se(page, () => window.__se.skipTo(12 * 60));
  for (const [x, y] of [[17.5, 9.6], [17.3, 9.7], [17.7, 9.6]]) {
    await go(page, x, y);
    if ((await se(page, () => window.__se.target()))?.id === "pasaj") break;
  }
  assert.equal((await se(page, () => window.__se.target()))?.id, "pasaj", "the arcade door is offered");
  await page.keyboard.press("KeyE");
  for (const id of ["kuyumcu", "ganyan", "banka", "av", "tekel"]) {
    await page.click(`#panel [data-svc="go:${id}"]`);
    assert.ok((await page.textContent("#panel h2")).length > 3, `${id} has a counter`);
    if (id !== "tekel") await page.click('#panel [data-svc="go:pasaj"]');
  }
  const beforeBeer = (await state(page)).money;
  await page.click('#panel [data-svc="buy:bira"]');
  assert.equal((await state(page)).money, beforeBeer - 7.5, "a beer at its 2017 shelf price");
  await page.click('#panel [data-a="close"]');
  await page.keyboard.press("KeyC");
  await page.waitForSelector('#panel [data-svc="use:bira"]');
  await page.click('#panel [data-svc="use:bira"]');
  assert.equal(await se(page, () => window.__se.world().player.body.alkol), 13);
  await page.screenshot({ path: join(out, "pocket.png") });
  await page.click('#panel [data-a="close"]');
  await page.waitForSelector("#panel", { state: "hidden" });
  report.checks.arcade = true;

  // ---- the dark side: F opens it, it names its risks, and a clean player has a clean file -------
  await page.keyboard.press("KeyF");
  await page.waitForSelector('#panel [data-svc="yankesici"]');
  assert.equal(await page.textContent("#panel h2"), "Karanlık işler");
  assert.match(await page.textContent("#panel .rows"), /temiz/);
  assert.equal(await page.locator("#panel [data-svc]").count(), 14, "fourteen things to do (a till by day and the table of a big job came with D7b, a mask and a bag over a camera with D7c, what lies at home with D7d), each enabled or saying why not");
  await page.screenshot({ path: join(out, "dark.png") });
  await page.click('#panel [data-a="close"]');
  await page.waitForSelector("#panel", { state: "hidden" });
  assert.equal(await page.isVisible("#wanted"), false, "nobody is looking for a newcomer");
  report.checks.dark = true;

  // ---- the long arcs: H opens the life sheet; the estate agent and the accountant have counters ----
  await page.keyboard.press("KeyH");
  await page.waitForSelector('#panel [data-svc="go:ibadet"]');
  assert.match(await page.textContent("#panel .rows"), /kirada/, "a new arrival rents");
  await page.click('#panel [data-svc="go:ibadet"]');
  assert.ok((await page.textContent("#panel h2")).length > 3);
  await page.click('#panel [data-a="close"]');
  await page.keyboard.press("KeyE");
  for (const id of ["emlak", "ticaret"]) {
    await page.click(`#panel [data-svc="go:${id}"]`);
    assert.ok((await page.locator("#panel [data-svc]").count()) > 3, `${id} lists what it offers`);
    await page.click('#panel [data-svc="go:pasaj"]');
  }
  await page.screenshot({ path: join(out, "arcade.png") });
  await page.click('#panel [data-a="close"]');
  await page.waitForSelector("#panel", { state: "hidden" });
  report.checks.life = true;

  // ---- ten conversations --------------------------------------------------------------------
  await go(page, 20.5, 16.5);
  await se(page, () => window.__se.speed(2));
  // Walk towards whoever is nearest; whenever the game itself offers "… ile konuş" for someone
  // new, press E. Every such offer must turn into a working conversation.
  const skipped = new Map();
  // The limit is on game time, not wall time: a slow machine runs the game clock slowly too,
  // and must not fail a check the game itself would pass. Wall time is only a last resort.
  const startedAt = await se(page, () => window.__se.minute());
  const deadline = Date.now() + 720000;
  while (report.conversations.length < 10 && Date.now() < deadline && (await se(page, () => window.__se.minute())) < startedAt + 480) {
    const done = report.conversations.map((c) => c.id);
    const cand = await se(page, ([met, skip]) => {
      const w = window.__se.world(),
        p = w.player;
      const list = w.npcs.filter((n) => !n.hidden && !met.includes(n.id) && !skip.includes(n.id) && n.y >= 9 && n.x >= 8);
      list.sort((a, b) => (a.x - p.x) ** 2 + (a.y - p.y) ** 2 - ((b.x - p.x) ** 2 + (b.y - p.y) ** 2));
      return list[0]?.id ?? null;
    }, [done, [...skipped.keys()].filter((id) => skipped.get(id) > Date.now())]);
    if (!cand) {
      await page.waitForTimeout(500);
      continue;
    }
    let hail = null;
    const giveUp = Date.now() + 9000;
    while (!hail && Date.now() < giveUp) {
      const pos = await se(page, (id) => {
        const n = window.__se.world().npcs.find((x) => x.id === id);
        return n.hidden ? null : [n.x, n.y];
      }, cand);
      if (!pos) break;
      await se(page, ([x, y]) => window.__se.goto(x, y), pos);
      await page.waitForTimeout(150);
      // Look and press in one step inside the page, so the street cannot move on between the
      // game offering "… ile konuş" and the key landing. It is the same key event a keyboard
      // sends; real key presses are covered by the movement and tea checks above.
      hail = await se(page, (met) => {
        const t = window.__se.target();
        if (!t || t.kind !== "npc" || met.includes(t.id)) return null;
        const w = window.__se.world();
        window.__se.goto(w.player.x, w.player.y);
        document.dispatchEvent(new KeyboardEvent("keydown", { code: "KeyE", key: "e", bubbles: true }));
        const c = w.convo;
        return { offered: t.id, convo: c ? { npc: c.npc, hurry: c.hurry, text: c.text } : null };
      }, done);
    }
    if (!hail) {
      skipped.set(cand, Date.now() + 20000); // indoors, on the ferry, or behind a cat: try someone else first
      continue;
    }
    const entry = { id: hail.offered, ok: false };
    try {
      const convo = hail.convo;
      assert.ok(convo && convo.text.length > 5, "every offer turns into a conversation and the neighbour says something");
      await page.waitForSelector("#talk:not([hidden])", { timeout: 15000 });
      entry.id = convo.npc;
      entry.name = await page.textContent("#talk-name");
      entry.hurry = convo.hurry;
      if (!convo.hurry) {
        await page.waitForTimeout(600); // dither like a person would; the neighbour must wait
        await page.click('#talk-opts [data-opt="small"]', { timeout: 15000 });
        await page.waitForTimeout(200);
        await page.keyboard.press("Digit2");
        await page.waitForTimeout(200);
      }
      entry.line = (await page.textContent("#talk-text")).slice(0, 80);
      // someone rushing for the ferry may already have run off; otherwise say goodbye
      if (await se(page, () => !!window.__se.world().convo)) await page.click('#talk-opts [data-opt="bye"]', { timeout: 15000 }).catch((err) => {
        if (!convo.hurry) throw err;
      });
      await page.waitForSelector("#talk", { state: "hidden", timeout: 30000 });
      entry.ok = true;
    } catch (err) {
      entry.error = String(err.message).slice(0, 200);
    }
    report.conversations.push(entry);
  }
  await page.screenshot({ path: join(out, "after-conversations.png") });
  assert.equal(report.conversations.length, 10, "ten neighbours were reachable");
  assert.equal(report.conversations.filter((c) => c.ok).length, 10, "ten out of ten conversations worked");

  // ---- save, reload the page, continue ------------------------------------------------------
  await se(page, () => window.__se.speed(1));
  await page.keyboard.press("Escape");
  await page.click('#panel [data-a="saves"]');
  await page.click('#panel [data-save="1"]');
  const saved = await state(page);
  await page.reload();
  await page.waitForFunction(() => window.__se);
  await page.click("#continue");
  await page.waitForSelector("#hud:not([hidden])");
  const loaded = await state(page);
  assert.equal(loaded.name, "Tarık");
  // the clock is already running again by the time we look, so allow it a moment; never backwards
  assert.ok(loaded.minute >= saved.minute && loaded.minute - saved.minute <= 2, `clock resumed at ${loaded.minute}, saved at ${saved.minute}`);
  assert.ok(Math.abs(loaded.x - saved.x) < 0.01 && Math.abs(loaded.y - saved.y) < 0.01, "position restored");
  assert.equal(loaded.met.length, saved.met.length);
  report.checks.saveReload = true;

  // ---- photograph mode: the game stands still, the picture can be dressed and saved, and nothing is changed by it ----
  await page.keyboard.press("Escape");
  await page.click('#panel [data-a="photo"]');
  await page.waitForSelector("#photo:not([hidden])");
  const frozen = await se(page, () => [window.__se.world().tick, window.__se.world().weather.kind]);
  assert.equal(await se(page, () => getComputedStyle(document.querySelector("#hud")).display), "none", "the HUD is out of the picture");
  await se(page, () => {
    const i = document.querySelector("#photo-tod");
    i.value = "1260";
    i.dispatchEvent(new Event("input", { bubbles: true }));
  });
  await page.click('#photo-season [data-s="4"]');
  await page.click('#photo-weather [data-w="rain"]');
  assert.equal(await page.textContent("#photo-clock"), "21:00");
  await page.click("#photo-people");
  assert.equal(await page.getAttribute("#photo-people", "aria-pressed"), "false", "the neighbours can be sent out of the frame");
  await page.waitForTimeout(600);
  const [shot] = await Promise.all([page.waitForEvent("download", { timeout: 20000 }), page.click("#photo-save")]);
  assert.match(shot.suggestedFilename(), /^daramcik-.*\.png$/);
  assert.ok(statSync(await shot.path()).size > 20000, "the saved picture is a real image");
  await page.screenshot({ path: join(out, "photo.png") });
  assert.deepEqual(await se(page, () => [window.__se.world().tick, window.__se.world().weather.kind]), frozen, "the game did not move and its weather is its own");
  await page.keyboard.press("Escape");
  await page.waitForSelector("#photo", { state: "hidden" });
  assert.equal(await se(page, () => document.body.classList.contains("in-photo")), false);
  report.checks.photo = true;

  // ---- one picture: the pause menu no longer offers a graphics choice -------------------------
  await page.keyboard.press("Escape");
  await page.waitForSelector('#panel [data-a="close"]');
  assert.equal(await page.locator('#panel [data-a="gfx"]').count(), 0, "no graphics button in the pause menu");
  await page.click('#panel [data-a="close"]');
  await page.waitForSelector("#panel", { state: "hidden" });
  await page.waitForTimeout(500);
  report.checks.menu = true;

  // ---- the character: a level badge, the sheet, the tree (K), a point spent, the bag's weight --------
  {
    assert.match(await page.textContent("#hud-level"), /Seviye 1/);
    const chosen = await se(page, () => window.__se.world().player.rpg.traits);
    assert.equal(chosen.length, 2, "the two traits reached the world");
    await se(page, () => {
      const r = window.__se.world().player.rpg;
      r.points = 1;
      r.attr.karizma = Math.max(r.attr.karizma, 3);
    });
    await page.waitForFunction(() => /1 puan/.test(document.querySelector("#hud-level").textContent));
    await page.keyboard.press("KeyK");
    await page.waitForSelector("#panel .tree");
    assert.equal(await page.locator("#panel .perk").count(), 18, "six branches of three steps");
    await page.click('#panel .perk[data-perk="tatlidil"]');
    await page.waitForSelector('#panel .perk.got[data-perk="tatlidil"]');
    assert.match(await page.textContent("#panel .said"), /Tatlı dil/);
    await page.screenshot({ path: join(out, "skills.png") });
    await page.click('#panel [data-tab="self"]');
    await page.waitForSelector("#panel .stat.attr");
    assert.equal(await page.locator("#panel .stat.attr").count(), 6, "six attributes on the sheet");
    await page.click('#panel [data-a="close"]');
    await page.waitForSelector("#panel", { state: "hidden" });
    await page.keyboard.press("KeyC");
    await page.waitForSelector("#panel .svc");
    assert.match(await page.textContent("#panel .svc"), /Yük\s*[\d,]+\/\d+ kg/);
    await page.keyboard.press("Escape");
    await page.waitForSelector("#panel", { state: "hidden" });
    report.checks.rpg = { traits: chosen, perk: "tatlidil" };
  }

  // ---- the tram: a ticket at a stop, a journey that takes its time, off at the other end -------
  await se(page, () => {
    const p = window.__se.world().player;
    p.x = 10.5;
    p.y = 9.5;
    p.money = Math.max(p.money, 20);
  });
  if ((await se(page, () => window.__se.minute() % 1440)) >= 360) {
    await page.waitForFunction(() => /Tramvaya bin/.test(document.querySelector("#prompt").textContent) && !document.querySelector("#prompt").hidden, null, { timeout: 8000 });
    await page.keyboard.press("KeyE");
    await page.waitForSelector('#panel [data-svc="git4"]');
    assert.match(await page.textContent("#panel h2"), /Martı durağı/);
    const cash = await se(page, () => window.__se.world().player.money);
    await page.click('#panel [data-svc="git4"]');
    await page.waitForFunction(() => window.__se.world().player.held === "tramvay");
    await page.waitForFunction(() => /Sonraki durak: Cami/.test(document.querySelector("#sleep-label").textContent), null, { timeout: 5000 });
    await page.waitForFunction(() => window.__se.world().player.held === null, null, { timeout: 40000 });
    const there = await se(page, () => [window.__se.world().player.x, window.__se.world().player.y, window.__se.world().player.money]);
    assert.deepEqual(there.slice(0, 2), [72.5, 9.5], "set down at the Cami stop");
    assert.ok(Math.abs(cash - there[2] - 2.3) < 0.001, "for the price of one ticket");
    await page.screenshot({ path: join(out, "tram.png") });
    report.checks.tram = true;
  } else report.checks.tram = "no service at this hour";
  await page.keyboard.press("KeyJ");
  await page.click('#panel [data-tab="people"]');
  await page.screenshot({ path: join(out, "journal.png") });
  const pageErrors = await se(page, () => window.__se.errors());
  report.errors = [...errors, ...pageErrors];
  assert.deepEqual(report.errors, [], "no console errors during the play session");
  await context.close();

  // ---- no keyboard: a phone. Tap the ground to walk, tap the prompt to talk, the bar's buttons for the rest ----
  {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    const tp = await ctx.newPage();
    const errs = [];
    tp.on("console", (m) => m.type() === "error" && errs.push(m.text()));
    tp.on("pageerror", (e) => errs.push(String(e.message)));
    await tp.goto(`${base}?qa=1`);
    await tp.waitForFunction(() => window.__se, null, { timeout: 20000 });
    await tp.tap("#new");
    await tp.fill("#name", "Dokun");
    await tp.tap("#rpg-roll");
    const creatorWide = await se(tp, () => document.documentElement.scrollWidth);
    assert.ok(creatorWide <= 390, `the creator fits a phone (${creatorWide}px)`);
    await tp.screenshot({ path: join(out, "touch-creator.png"), fullPage: true });
    await tp.tap("#start");
    await tp.waitForSelector("#hud:not([hidden])");
    assert.equal(await tp.locator("#panel").isHidden(), true, "no page to read before the game begins");
    await ordinaryDay(tp);
    // out in the square: tap a spot a little way off and the player walks there
    await se(tp, () => {
      const p = window.__se.world().player;
      p.x = 20.5;
      p.y = 16.5;
    });
    await tp.waitForTimeout(800);
    const from = await se(tp, () => [window.__se.world().player.x, window.__se.world().player.y]);
    await tp.touchscreen.tap(195 + 90, 422 + 40);
    await tp.waitForTimeout(2500);
    const to = await se(tp, () => [window.__se.world().player.x, window.__se.world().player.y]);
    assert.ok(Math.hypot(to[0] - from[0], to[1] - from[1]) > 0.8, `a tap on the ground walks the player there (${from} → ${to})`);
    // beside someone: the prompt is a button. On a slow machine whoever was chosen may have walked off before the picture
    // catches up, so the player is stood beside somebody else until one of them is still there
    await tp.waitForFunction(
      () => {
        const el = document.querySelector("#prompt");
        if (!el.hidden && /konuş/.test(el.getAttribute("aria-label") ?? "")) return true;
        const w = window.__se.world(),
          still = w.npcs.filter((q) => !q.hidden && q.pi >= q.path.length && !q.goal),
          n = still[(window.__beside = (window.__beside ?? -1) + 1) % still.length];
        Object.assign(w.player, { x: n.x + 0.5, y: n.y, mx: 0, my: 0 });
        return false;
      },
      null,
      { timeout: 20000, polling: 900 },
    );
    await tp.tap("#prompt");
    await tp.waitForSelector("#talk:not([hidden])");
    await tp.screenshot({ path: join(out, "touch-talk.png") });
    const opts = await tp.$$("#talk-opts button");
    await opts[opts.length - 1].tap();
    await tp.waitForSelector("#talk", { state: "hidden" });
    // the bar: notebook and life, no keys needed
    await tp.tap('.keys button[data-key="KeyJ"]');
    await tp.waitForSelector("#panel:not([hidden])");
    assert.match(await tp.textContent("#panel h2"), /Defter/);
    await tp.tap('#panel [data-a="close"]');
    await tp.waitForSelector("#panel", { state: "hidden" });
    // the level badge opens the tree with a tap
    await tp.tap("#hud-level");
    await tp.waitForSelector("#panel .tree");
    const treeWide = await se(tp, () => Math.max(document.documentElement.scrollWidth, document.querySelector("#panel .sheet").scrollWidth - document.querySelector("#panel .sheet").clientWidth + 390));
    assert.ok(treeWide <= 390, `the tree fits a phone (${treeWide}px)`);
    await tp.screenshot({ path: join(out, "touch-skills.png") });
    await tp.tap('#panel [data-a="close"]');
    await tp.waitForSelector("#panel", { state: "hidden" });
    await tp.tap('.keys button[data-key="KeyJ"]');
    await tp.tap('#panel .book-top [data-tab="life"]');
    assert.match(await tp.textContent("#panel h2"), /Hayat/);
    assert.equal(await tp.locator("#panel .book-top [data-tab]").count(), 6, "one row of pages for everything about the player");
    await tp.screenshot({ path: join(out, "touch-life.png") });
    const wide = await se(tp, () => document.documentElement.scrollWidth);
    assert.ok(wide <= 390, `nothing spills off a phone screen (${wide}px)`);
    assert.deepEqual([...errs, ...(await se(tp, () => window.__se.errors()))], [], "no errors when played by touch");
    report.checks.touch = true;
    await ctx.close();
  }
  // the first screen on a slow line, and on one that breaks
  report.checks.slow = await slowChecks(browser, base, out);
  report.checks.phone = await phoneChecks(browser, base, out);
  report.checks.firstDay = await eyesOnly(browser, base, out);
  report.checks.moments = await momentChecks(browser, base, out);
  report.checks.road = await roadChecks(browser, base, out);
  // a flat made into a home, and the clothes one goes about in
  report.checks.flat = await flatChecks(browser, base, out);
  // people of one's own, corners to hold, and what is being said
  report.checks.crew = await crewChecks(browser, base, out);
  // the second-hand trade, from the advertisement to the money
  report.checks.elden = await eldenChecks(browser, base, out);
  // a wage: the interview, a day in every post, whatever comes up, and the way out
  report.checks.career = await careerChecks(browser, base, out);
  // the classroom and the barracks (school.mjs)
  report.checks.school = await schoolChecks(browser, base, out);
  report.checks.shop = await shopChecks(browser, base, out);
  report.checks.estate = await estateChecks(browser, base, out);
  // one's own people: the telephone of a Sunday, days under one roof, and a wedding (family.mjs)
  report.checks.family = await familyChecks(browser, base, out);
  // children: the bed, a flat full of them, the swings, two houses and a suitcase in the hall (kids.mjs)
  report.checks.kids = await kidChecks(browser, base, out);
  // the body over the years, the three floors of Köşe Han, and a year at a time (years.mjs)
  report.checks.years = await yearChecks(browser, base, out);
  // the neighbours' own years, the end of a long life and whoever has the keys after it (heir.mjs)
  report.checks.heir = await heirChecks(browser, base, out);
  // what a lira is worth: the paper in January, a rent when its year is up, and every page in the dearest of the years (dues.mjs)
  report.checks.dues = await duesChecks(browser, base, out);
  report.checks.bills = await billChecks(browser, base, out);
  report.checks.days = await dayChecks(browser, base, out);
  // somebody in uniform behind one; the workshop, three doors on the hill, a night on the quay (chase.mjs)
  report.checks.chase = await chaseChecks(browser, base, out);
  // a job from the kitchen table to the bag on the shoulder, a till in daylight, whoever saw it (caper.mjs)
  report.checks.caper = await caperChecks(browser, base, out);
  // the days inside, a biscuit tin, two who lend, and crates on a Thursday night (ward.mjs)
  report.checks.ward = await wardChecks(browser, base, out);
  // how a life may end, what is on the wrist, twelve names on the ground and a closed envelope (fate.mjs)
  report.checks.fate = await fateChecks(browser, base, out);
  // a scarf, the boxes over the doors and the ways out of a file; a door behind which somebody waits (tani.mjs)
  report.checks.tani = await taniChecks(browser, base, out);
  // a name and what comes with it: whoever knocks, four chairs, a table, and somebody who comes along (nizam.mjs)
  report.checks.nizam = await nizamChecks(browser, base, out);
  // what has a hold on one: thirteen evenings, a voice, a desk, a ward, a ring of chairs (habit.mjs)
  report.checks.habit = await habitChecks(browser, base, out);
  // who looks, what one knows, a match, the paper, and what comes back after months (fame.mjs)
  report.checks.fame = await fameChecks(browser, base, out);
  // a yellow car and a moped by the minute (dama.mjs)
  report.checks.dama = await damaChecks(browser, base, out);
  // a cat, six rooms, a seal, a shelf, an evening at home, three chairs on a pavement (quarter.mjs)
  report.checks.quarter = await quarterChecks(browser, base, out);
  // a word across the pavement and everybody running (sokak.mjs); three dogs and one that comes home (kopek.mjs)
  report.checks.sokak = await sokakChecks(browser, base, out);
  report.checks.kopek = await kopekChecks(browser, base, out);
  // Saturdays, a council and what it builds, a pavement (meclis.mjs); a building and a jar (bina.mjs); a card, a parcel, a game (kart.mjs)
  report.checks.meclis = await meclisChecks(browser, base, out);
  report.checks.bina = await binaChecks(browser, base, out);
  report.checks.kart = await kartChecks(browser, base, out);
  // what is felt, wanted and feared; a stove, a plug, a saz, an easel, four pots, six evenings; three small games with a finger and with keys (hal.mjs)
  report.checks.hal = await halChecks(browser, base, out);
  // a body and an evening: a cellar, a ring, ink, a poster, a library, a gift, a floor; four more small games (aksam.mjs)
  report.checks.aksam = await aksamChecks(browser, base, out);
  // a cellar, a hoop, a cup, a road, the water, the fair, the snow; seven more of the small games (dis.mjs)
  report.checks.dis = await disChecks(browser, base, out);
  // what happens by itself, small work, fourteen places to go to and a passport (yol.mjs)
  report.checks.yol = await yolChecks(browser, base, out);
  report.checks.donem = await donemChecks(browser, base, out);
  report.checks.vefa = await vefaChecks(browser, base, out);
  report.checks.zanaat = await zanaatChecks(browser, base, out);
  report.checks.edeb = await edebChecks(browser, base, out);
  report.checks.cakis = await cakisChecks(browser, base, out);
  // days set once and let go by, stopped, answered, and lived by hand again
  report.checks.time = await timeChecks(browser, base, out);
  // a life on a card and on a film, and a moment of the street: handed over
  report.checks.share = await shareChecks(browser, base, out);
  // the worst a browser can do to a life, and the worst a life can hold: too much of everything, nothing, one of each
  report.checks.saves = await saveChecks(browser, base, out);
  report.checks.vatandas = await vatandasChecks(browser, base, out);
  report.checks.semtler = await semtlerChecks(browser, base, out);
  report.checks.tasinma = await tasinmaChecks(browser, base, out);
  report.checks.kayip = await kayipChecks(browser, base, out);
  report.checks.uzak = await uzakChecks(browser, base, out);
  report.checks.karakol = await karakolChecks(browser, base, out);
  report.checks.sube = await subeChecks(browser, base, out);
  report.checks.interruptions = await interruptionChecks(browser, base, out);
  report.checks.worst = await worstMust(browser, base, out);

  // ---- a player who once chose the old 3D view: the choice is forgotten and the game draws as usual ----
  {
    const context3 = await browser.newContext({ viewport: { width: 1280, height: 720 } });
    await context3.addInitScript(() => {
      if (!sessionStorage.getItem("seeded")) {
        localStorage.setItem("tariklab.social-engine.gfx", "high");
        sessionStorage.setItem("seeded", "1");
      }
    });
    const page3 = await context3.newPage();
    const errors3 = [];
    page3.on("console", (m) => m.type() === "error" && errors3.push(m.text()));
    page3.on("pageerror", (e) => errors3.push(String(e.message)));
    await page3.goto(`${base}?qa=1`);
    await page3.waitForFunction(() => window.__se, null, { timeout: 20000 });
    assert.equal(await se(page3, () => localStorage.getItem("tariklab.social-engine.gfx")), null, "the old graphics choice is forgotten");
    await newGame(page3);
    // out on the main street, where the picture is at its fullest
    await se(page3, () => Object.assign(window.__se.world().player, { x: 24.5, y: 11.3 }));
    await page3.waitForTimeout(2500);
    const drawn = await se(page3, () => {
      const c = document.getElementById("view"),
        px = c.getContext("2d").getImageData(0, 0, c.width, c.height).data,
        seen = new Set();
      for (let i = 0; i < px.length; i += 4 * 997) seen.add((px[i] << 16) | (px[i + 1] << 8) | px[i + 2]);
      return { colours: seen.size, webgl: [...document.querySelectorAll("canvas")].some((k) => k.getAttribute("aria-hidden") === "true" && k.style.position === "absolute") };
    });
    assert.ok(drawn.colours > 200, `the scene is drawn (${drawn.colours} colours sampled)`);
    assert.equal(drawn.webgl, false, "no second (WebGL) canvas");
    // after dark too: lamps and lit windows
    await se(page3, () => window.__se.skipTo(1320));
    await page3.waitForTimeout(1500);
    await page3.screenshot({ path: join(out, "play-night.png") });
    assert.deepEqual([...errors3, ...(await se(page3, () => window.__se.errors()))], [], "no errors");
    report.checks.oldChoice = true;
    await context3.close();
  }

  // ---- stories, dice, a fight and the kıraathane, played through the screen ------------------------
  {
    const ctx5 = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    const p5 = await ctx5.newPage();
    const e5 = [];
    p5.on("pageerror", (e) => e5.push(String(e.message)));
    await p5.goto(`${base}?qa=1`);
    await p5.waitForFunction(() => window.__se, null, { timeout: 20000 });
    await newGame(p5, "Hikâye");
    await p5.waitForSelector("#panel", { state: "hidden" });
    // bring Nuri amca to the player's door: his story is open from the first day
    const beside = (id) => se(p5, (who) => {
      const w = window.__se.world(),
        n = w.npcs.find((q) => q.id === who);
      w.player.x = 24.5;
      w.player.y = 17;
      Object.assign(n, { hidden: null, x: 25.2, y: 17, path: [], pi: 0, goal: null, act: { type: "idle", until: window.__se.minute() + 240 } });
      for (const o of w.npcs) if (o !== n && !o.hidden && Math.hypot(o.x - 24.5, o.y - 17) < 4) o.x += 9;
    }, id);
    await beside("nuri");
    await p5.waitForFunction(() => window.__se.target()?.id === "nuri");
    await p5.keyboard.press("KeyE");
    await p5.waitForSelector('#talk-opts [data-opt="story:nuri1"]');
    await p5.click('#talk-opts [data-opt="story:nuri1"]');
    await p5.waitForSelector('#talk-opts [data-opt="pick:nuri1:sozlesme"]');
    assert.match(await p5.textContent('#talk-opts [data-opt="pick:nuri1:sozlesme"]'), /🎲 Zihin 4 · %\d+/, "the roll and its chance are on the button");
    await p5.screenshot({ path: join(out, "story.png") });
    await p5.click('#talk-opts [data-opt="pick:nuri1:sozlesme"]');
    await p5.waitForFunction(() => /🎲 Zihin: (tuttu|tutmadı)/.test(window.__se.world().convo?.text ?? ""));
    await p5.click('#talk-opts [data-opt="bye"]');
    await p5.waitForSelector("#talk", { state: "hidden" });
    assert.equal(await se(p5, () => window.__se.world().player.story.nuri.at), "nuri15");
    // the journal lists the stories
    await p5.keyboard.press("KeyJ");
    await p5.click('#panel [data-tab="stories"]');
    assert.equal(await p5.locator("#panel .row.story").count(), 11);
    await p5.keyboard.press("Escape");
    await p5.waitForSelector("#panel", { state: "hidden" });
    // rough language is a switch in the pause menu, off by default
    await p5.keyboard.press("Escape");
    assert.match(await p5.textContent('#panel [data-a="harsh"]'), /Sert dil: kapalı/);
    await p5.click('#panel [data-a="harsh"]');
    assert.match(await p5.textContent('#panel [data-a="harsh"]'), /Sert dil: açık/);
    await p5.click('#panel [data-a="harsh"]');
    await p5.click('#panel [data-a="close"]');
    await p5.waitForSelector("#panel", { state: "hidden" });
    // a fight: the panel opens by itself, moves are buttons and number keys, and it ends
    await se(p5, () => {
      const w = window.__se.world();
      w.player.stats.saglik = 100;
      w.player.rpg.attr.beden = 9;
    });
    await se(p5, () => window.__se.fight({ name: "Deneme", skill: 2 }));
    await p5.waitForSelector("#panel .fight");
    assert.ok((await p5.locator("#panel .fight .moves button").count()) >= 6);
    await p5.screenshot({ path: join(out, "fight.png") });
    // the fight is on the street: no dimming veil over the middle of the screen, the panel stands aside
    const box = await p5.locator("#panel .fight").boundingBox(),
      vp = p5.viewportSize();
    assert.ok(box.x + box.width / 2 > vp.width * 0.55 || box.y + box.height / 2 > vp.height * 0.55, "the fight panel leaves the fighters in view");
    // the score turns to the fight's pulse
    await p5.waitForFunction(() => window.__se.sound().mood === "fight", null, { timeout: 4000 }).catch(() => {});
    assert.equal(await se(p5, () => window.__se.sound().mood), "fight", "the music follows the fight");
    await p5.click('#panel .fight [data-move="savun"]');
    for (let i = 0; i < 60 && !(await se(p5, () => window.__se.world().fight?.done)); i++) await p5.keyboard.press("1");
    assert.equal(await se(p5, () => window.__se.world().fight.done), "yendi");
    await p5.click('#panel [data-a="fightclose"]');
    await p5.waitForSelector("#panel", { state: "hidden" });
    assert.equal(await se(p5, () => window.__se.world().fight), null);
    assert.deepEqual(e5, [], "no errors");
    report.checks.story = true;
    report.checks.fight = true;
    await ctx5.close();
  }

  // ---- a life saved before the character update: listed, not openable, and the title says why ----
  {
    const ctx4 = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    await ctx4.addInitScript(() => {
      if (sessionStorage.getItem("seeded")) return;
      sessionStorage.setItem("seeded", "1");
      localStorage.setItem("tariklab.social-engine.auto", JSON.stringify({ game: "social-engine", v: 8, sum: 0, body: "{}" }));
      localStorage.setItem("tariklab.social-engine.auto.meta", JSON.stringify({ slot: "auto", name: "Eski", minute: 420, savedAt: 1 }));
    });
    const p4 = await ctx4.newPage();
    const e4 = [];
    p4.on("pageerror", (e) => e4.push(String(e.message)));
    await p4.goto(`${base}?qa=1`);
    await p4.waitForFunction(() => window.__se, null, { timeout: 20000 });
    assert.equal(await p4.isDisabled("#continue"), true, "an old life cannot be continued");
    assert.match(await p4.textContent("#boot"), /karakter güncellemesinden önceki/);
    await newGame(p4, "Yeni");
    assert.deepEqual(e4, [], "no errors");
    report.checks.oldSave = true;
    await ctx4.close();
  }
  // what a check has found and only written down fails the run like anything else
  assert.deepEqual(found(report.checks), [], "nothing on any page lies over, runs out of or says what it should not");
  report.ok = true;
} catch (err) {
  report.ok = false;
  report.failure = String(err.stack || err).slice(0, 1500);
  // whose lives were open when it happened: SE_SEED=<one of them> lives it again
  report.seeds = (await Promise.all(browser.contexts().flatMap((c) => c.pages()).map((q) => q.evaluate(() => window.__se?.world?.()?.seed ?? null).catch(() => null)))).filter(Boolean);
} finally {
  await browser.close();
  writeFileSync(join(out, "results.json"), JSON.stringify(report, null, 2));
  console.log(JSON.stringify({ ok: report.ok, out, viewports: report.viewports.map((v) => `${v.width}:${v.errors.length}err`), venues: report.venues.filter((v) => v.entered && v.left).length, conversations: `${report.conversations.filter((c) => c.ok).length}/${report.conversations.length}`, checks: report.checks, failure: report.failure }, null, 1));
  if (!report.ok) process.exit(1);
}
