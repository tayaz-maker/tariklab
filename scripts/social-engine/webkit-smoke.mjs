// A short play session in WebKit (the engine Safari is built on), driven over plain WebDriver.
// Not part of CI: the runners have no WebKit. On a Debian/Ubuntu machine:
//
//   sudo apt-get install -y --no-install-recommends webkit2gtk-driver xvfb
//   Xvfb :99 -screen 0 1400x1000x24 &  DISPLAY=:99 WebKitWebDriver --port=4444 &
//   node scripts/social-engine/serve.mjs &
//   node scripts/social-engine/webkit-smoke.mjs            # screenshots land in $TMPDIR/social-engine-webkit
//
// It starts a life, walks with real keys, enters a shop, buys a tea with real clicks, opens the pause menu and
// looks at both pictures (3D and 2D). It fails on any page error. WebKitGTK is not Safari itself (Safari draws
// through Metal), but it is the same page engine and the same shader translator, and it honours shader precision
// the way phone GPUs do, which desktop Chrome does not.
import assert from "node:assert/strict";
import { mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const base = process.env.SE_URL || "http://127.0.0.1:8098/games/social-engine/index.html";
const driver = process.env.WK_DRIVER || "http://127.0.0.1:4444";
const browserPath = process.env.WK_BROWSER || "/usr/lib/x86_64-linux-gnu/webkit2gtk-4.1/MiniBrowser";
const out = process.env.SE_OUT || join(tmpdir(), "social-engine-webkit");
mkdirSync(out, { recursive: true });

const call = async (method, path, body) => {
  const r = await fetch(driver + path, { method, headers: { "content-type": "application/json" }, body: body ? JSON.stringify(body) : undefined });
  const j = await r.json();
  if (j.value && j.value.error) throw new Error(`${path}: ${j.value.error} ${j.value.message}`);
  return j.value;
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const session = await call("POST", "/session", { capabilities: { alwaysMatch: { "webkitgtk:browserOptions": { binary: browserPath, args: ["--automation"] } } } });
const S = `/session/${session.sessionId}`;
const js = (script, args = []) => call("POST", `${S}/execute/sync`, { script, args });
const shot = async (name) => writeFileSync(join(out, `${name}.png`), Buffer.from(await call("GET", `${S}/screenshot`), "base64"));
const until = async (script, what, ms = 60000) => {
  for (const t0 = Date.now(); Date.now() - t0 < ms; await sleep(250)) if (await js(`return !!(${script})`)) return;
  throw new Error(`timed out waiting for ${what}`);
};
const click = async (css) => {
  const el = await call("POST", `${S}/element`, { using: "css selector", value: css });
  await call("POST", `${S}/element/${Object.values(el)[0]}/click`, {});
};
const type = async (css, text) => {
  const el = await call("POST", `${S}/element`, { using: "css selector", value: css });
  await call("POST", `${S}/element/${Object.values(el)[0]}/clear`, {});
  await call("POST", `${S}/element/${Object.values(el)[0]}/value`, { text });
};
const hold = (key, ms) =>
  call("POST", `${S}/actions`, { actions: [{ type: "key", id: "kb", actions: [{ type: "keyDown", value: key }, { type: "pause", duration: ms }, { type: "keyUp", value: key }] }] });
const state = () => js("const w = window.__se.world(), p = w.player; return { x: p.x, y: p.y, money: p.money, venue: window.__se.venue() }");
const go = async (x, y) => {
  await js("window.__se.goto(arguments[0], arguments[1])", [x, y]);
  await until("window.__se.arrived()", `arriving at ${x},${y}`, 90000);
};
const open = async (query) => {
  await call("POST", `${S}/url`, { url: `${base}?qa=1${query}` });
  await until("window.__se", "the game to load");
};
const report = { engine: "", gl: "", checks: {} };

try {
  await call("POST", `${S}/window/rect`, { width: 1280, height: 860 });

  // ---- the 3D picture ---------------------------------------------------------------------------
  await open("&r=3d");
  report.engine = await js("return navigator.userAgent");
  report.gl = await js("const g = document.createElement('canvas').getContext('webgl2'); return g ? String(g.getParameter(g.VERSION)) : 'no webgl2'");
  assert.match(await js("return document.querySelector('h1').textContent"), /SOCIAL/);
  await sleep(3000);
  assert.equal(await js("return window.__se.renderer()"), "3d", "the 3D view starts in WebKit");
  await shot("title");
  await click("#new");
  await type("#name", "Deniz");
  await click("#start");
  await until("!document.getElementById('hud').hidden && window.__se.world()", "the game to start");
  await click('#panel [data-a="close"]');
  await sleep(1500);
  assert.ok((await js("return window.__se.colours()")) > 200, "the 3D scene is painted");
  await shot("play-3d");
  report.checks.start3d = true;

  // real keys: D goes right on screen, A goes left
  const s0 = await state();
  await hold("d", 900);
  const s1 = await state();
  assert.ok(s1.x - s1.y > s0.x - s0.y + 0.2, "D moves the player to the right of the screen");
  await hold("a", 900);
  const s2 = await state();
  assert.ok(s2.x - s2.y < s1.x - s1.y - 0.2, "A moves the player to the left of the screen");
  report.checks.keyboard = true;
  assert.deepEqual(await js("return window.__se.errors()"), [], "no page errors in the 3D view");

  // ---- the 2D picture: the rest of the session runs here, where software WebKit keeps up -----------
  await open("&r=2d");
  await click("#new");
  await type("#name", "Deniz");
  await click("#start");
  await until("!document.getElementById('hud').hidden && window.__se.world()", "the game to start");
  await click('#panel [data-a="close"]');
  assert.equal(await js("return window.__se.renderer()"), "2d");
  await js("window.__se.speed(4)");
  await go(20.5, 16.5);
  assert.equal((await state()).venue, null, "outside");
  await go(24.5, 6.5);
  assert.equal((await state()).venue, "bakkal", "walked into the grocer's");
  await shot("bakkal");
  await go(20.5, 16.5);
  report.checks.venue = true;

  // a tea from the tea man, with a real key and a real click
  const atCounter = "window.__se.world().npcs.some((x) => x.act.type === 'work' && x.act.spot === 'w.cay' && !x.hidden && x.pi >= x.path.length)";
  await until(atCounter, "the tea man at his counter", 120000);
  const vendor = await js("return window.__se.world().npcs.find((x) => x.act.type === 'work' && x.act.spot === 'w.cay' && !x.hidden && x.pi >= x.path.length).id");
  let bought = false;
  for (let attempt = 0; attempt < 8 && !bought; attempt++) {
    for (const [x, y] of [[4.1, 15.9], [4.1, 15.6], [4.2, 16.2], [4.4, 15.5]]) {
      await go(x, y);
      if ((await js("const t = window.__se.target(); return t ? t.id : null")) === vendor) break;
    }
    if ((await js("const t = window.__se.target(); return t ? t.id : null")) !== vendor) continue;
    const before = (await state()).money;
    await hold("e", 60);
    await until("!document.getElementById('talk').hidden", "the conversation to open");
    if ((await js("const c = window.__se.world().convo; return c ? c.npc : null")) === vendor) {
      await click('#talk-opts [data-opt="buy:cay"]');
      await sleep(400);
      assert.equal((await state()).money, before - 1.5, "a tea costs what it cost in 2017");
      await shot("tea");
      bought = true;
    }
    await hold("", 60); // Escape
    await until("document.getElementById('talk').hidden", "the conversation to close");
  }
  assert.ok(bought, "bought a tea from the tea man");
  report.checks.talk = true;

  // the pause menu opens over the picture and closes again
  await hold("", 60);
  await until("!document.getElementById('panel').hidden", "the pause menu");
  await shot("menu");
  await click('#panel [data-a="close"]');
  await until("document.getElementById('panel').hidden", "the pause menu to close");
  report.checks.menu = true;

  // nothing of the HUD hangs off the window
  const off = await js(
    "return [...document.querySelectorAll('#hud .card, #hud .keys, #hud .feed')].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && (r.left < 0 || r.top < 0 || r.right > innerWidth || r.bottom > innerHeight); }).length",
  );
  assert.equal(off, 0, "the HUD stays on screen");
  assert.deepEqual(await js("return window.__se.errors()"), [], "no page errors in the 2D view");
  await shot("play-2d");
  console.log(JSON.stringify({ ok: true, ...report, out }, null, 1));
} catch (err) {
  await shot("failure").catch(() => {});
  console.error(JSON.stringify({ ok: false, ...report, error: String(err && err.message), out }, null, 1));
  process.exitCode = 1;
} finally {
  await call("DELETE", S).catch(() => {});
}
