// Son 100 Gün played by a real browser: whole lives at every size, in three languages, with real saves of the first edition.
//   node scripts/son100-browser.mjs [--serve public] [--shots <folder>]
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { mkdirSync, readFileSync, statSync } from "node:fs";
import { extname, join, normalize } from "node:path";
import { chromium } from "playwright";

const arg = (ad, yoksa) => (process.argv.includes(ad) ? process.argv[process.argv.indexOf(ad) + 1] : yoksa);
const kok = new URL(`../${arg("--serve", "public")}/`, import.meta.url).pathname, kareler = arg("--shots");
if (kareler) mkdirSync(kareler, { recursive: true });
const TUR = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".webp": "image/webp", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".json": "application/json" };
const sunucu = createServer((q, r) => {
  const yol = join(kok, normalize(decodeURIComponent(new URL(q.url, "http://x").pathname)));
  try {
    if (!statSync(yol).isFile()) throw new Error("folder");
    r.writeHead(200, { "content-type": TUR[extname(yol)] || "application/octet-stream" }).end(readFileSync(yol));
  } catch { r.writeHead(404).end(); }
});
await new Promise((ok) => sunucu.listen(0, "127.0.0.1", ok));
const adres = `http://127.0.0.1:${sunucu.address().port}/games/son-100-gun/index.html`;
const tarayici = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ["--no-sandbox"] });
const eskiler = JSON.parse(readFileSync(new URL("./fixtures/son-100-gun/v1-saves.json", import.meta.url), "utf8")).saves;

const BOY = [[390, 632, true], [320, 568, true], [360, 607, true], [844, 300, true], [768, 1000, true], [1366, 768, false], [1920, 1080, false]];
async function sayfa([w, h, mobil], { dil = "tr", hareket = "0", kayit = {}, yas = "1" } = {}) {
  const c = await tarayici.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: mobil ? 2 : 1, isMobile: mobil, hasTouch: mobil });
  await c.addInitScript(([d, m, k, y]) => {
    if (sessionStorage.getItem("kuruldu")) return;
    sessionStorage.setItem("kuruldu", "1");
    localStorage.setItem("tariklab.language", d);
    if (m) localStorage.setItem("tariklab.son100.hareket", m);
    if (y) localStorage.setItem("tariklab.son100.yas", y);
    for (const [a, b] of Object.entries(k)) localStorage.setItem(a, b);
  }, [dil, hareket, kayit, yas]);
  const p = await c.newPage(), hata = [];
  p.on("pageerror", (e) => hata.push(e.message));
  p.on("console", (m) => m.type() === "error" && hata.push(m.text()));
  p.on("requestfailed", (r) => hata.push(`failed ${r.url()}`));
  p.on("response", (r) => r.status() >= 400 && !/favicon/.test(r.url()) && hata.push(`${r.status()} ${r.url()}`));
  await p.goto(adres);
  await p.waitForSelector("h1");
  return { p, c, hata };
}
/** What must hold on every screen, whatever it shows. */
const olc = (p) => p.evaluate(() => {
  const d = document.documentElement, sorun = [], w = innerWidth;
  if (d.scrollWidth > w + 1) sorun.push(`page ${d.scrollWidth} wide`);
  const perde = !document.querySelector("#perde").hidden, kutu = document.querySelector("dialog[open]") || (perde ? document.querySelector("#perde") : document.querySelector("#app"));
  for (const e of kutu.querySelectorAll("button, summary, a")) {
    const r = e.getBoundingClientRect();
    if (r.width && (r.height < 43.5 || r.width < 40)) sorun.push(`small ${e.textContent.trim().slice(0, 30)} ${Math.round(r.width)}x${Math.round(r.height)}`);
    if (r.width && (r.left < -1 || r.right > w + 1)) sorun.push(`outside ${e.textContent.trim().slice(0, 30)}`);
    if (e.scrollWidth > e.clientWidth + 2 && getComputedStyle(e).display !== "inline") sorun.push(`cut ${e.textContent.trim().slice(0, 40)}`);
  }
  const gez = document.createTreeWalker(kutu, NodeFilter.SHOW_TEXT);
  while (gez.nextNode()) {
    const n = gez.currentNode, e = n.parentElement;
    if (!n.data.trim() || !e.getClientRects().length) continue;
    if (parseFloat(getComputedStyle(e).fontSize) < 13.9) sorun.push(`tiny ${n.data.trim().slice(0, 30)}`);
    if (/undefined|NaN|\[object|\{\w+(:\w+)?\}/.test(n.data)) sorun.push(`hole ${n.data.trim().slice(0, 50)}`);
  }
  return { sorun, boy: d.scrollHeight / innerHeight, ekran: document.querySelector("#app > main")?.className, h1: document.querySelectorAll("#app h1").length };
});
async function bak(p, ad) {
  const o = await olc(p);
  assert.deepEqual(o.sorun, [], `${ad} (${o.ekran})`);
  assert.equal(o.h1, 1, `${ad}: one heading`);
  return o;
}
const kare = async (p, ad) => { if (kareler) await p.screenshot({ path: join(kareler, `${ad}.png`) }); };

/** Plays to the end with a seeded player; every screen is looked at. */
async function hayat(p, ad, hayatId, tohum) {
  let a = tohum;
  const zar = (n) => { a = (Math.imul(a, 1103515245) + 12345) >>> 0; return (a >>> 8) % n; };
  await p.click('[data-is="yeni"]');
  await bak(p, `${ad} who`);
  await kare(p, `${ad}-kim`);
  await p.click(`[data-hayat="${hayatId}"]`);
  await p.click('[data-is="basla"]');
  const gorulen = {}, uzun = [];
  for (let i = 0; i < 260; i += 1) {
    if (await p.locator("#perde:not([hidden]) .takvim-perde").count()) {
      await bak(p, `${ad} calendar`);
      if (!gorulen.takvim) { gorulen.takvim = 1; await kare(p, `${ad}-takvim`); }
      await p.locator(".takvim-perde").click();
      await p.waitForFunction(() => document.querySelector("#perde").hidden);
      continue;
    }
    await p.waitForFunction(() => document.querySelector("#perde").hidden);
    const o = await bak(p, `${ad} step ${i}`);
    const tur = o.ekran.split(" ").slice(0, 2).join("-");
    if (!gorulen[tur]) await kare(p, `${ad}-${tur}`);
    gorulen[tur] = (gorulen[tur] || 0) + 1;
    if (/^oyun/.test(o.ekran) && !/listeyaz/.test(o.ekran)) uzun.push([o.boy, tur]);
    if (/bitis/.test(o.ekran)) return { gorulen, uzun };
    if (/listeyaz/.test(o.ekran)) {
      for (let k = 0; k < 3; k += 1) await p.locator('[data-liste][aria-pressed="false"]').nth(zar(5)).click();
      await p.click('[data-is="listeTamam"]');
      continue;
    }
    if (i % 23 === 5 && (await p.locator(".gunu").count())) {
      await p.click(".gunu");
      await bak(p, `${ad} sheet`);
      if (!gorulen.durum) { gorulen.durum = 1; await kare(p, `${ad}-durum`); }
      await p.keyboard.press("Escape");
      await p.waitForFunction(() => !document.querySelector("dialog"));
    }
    const d = p.locator(".secim button:not([disabled]), [data-eylem]:not([disabled]), .ana:not([disabled])");
    await d.nth(zar(await d.count())).click();
  }
  throw new Error(`${ad}: no end`);
}

let n = 0;
const tamam = (ad) => { n += 1; console.log(`ok ${n} ${ad}`); };
try {
  for (const [i, b] of BOY.entries()) {
    const { p, c, hata } = await sayfa(b), ad = `${b[0]}x${b[1]}`;
    await bak(p, `${ad} menu`);
    await kare(p, `${ad}-menu`);
    const { gorulen, uzun } = await hayat(p, ad, ["ogretmen", "usta", "cevirmen"][i % 3], 7 + i);
    for (const e of ["oyun", "oyun-sonuc", "oyun-gun"]) assert.ok(gorulen[e], `${ad}: never saw ${e}`);
    if (b[0] === 390) {
      const s = uzun.map((x) => x[0]).sort((x, y) => x - y);
      assert.ok(s.at(-1) <= 1.5, `a turn is ${s.at(-1).toFixed(2)} screens tall (${uzun.find((x) => x[0] === s.at(-1))[1]})`);
      assert.ok(s[Math.floor(s.length / 2)] <= 1.12, `the usual turn is ${s[Math.floor(s.length / 2)].toFixed(2)} screens`);
      console.log(`   on 390x632 a turn is ${s[Math.floor(s.length / 2)].toFixed(2)} screens tall, at most ${s.at(-1).toFixed(2)}`);
    }
    // The ending is remembered, the finished game opens at its end.
    await p.click('main [data-is="menu"]');
    await bak(p, `${ad} menu after`);
    assert.equal(await p.locator(".sonlar .var").count(), 1);
    await p.locator("[data-ac]").first().click();
    assert.equal(await p.locator("main.bitis").count(), 1);
    assert.deepEqual(hata, [], ad);
    await c.close();
    tamam(`a whole life at ${ad}`);
  }
  for (const dil of ["en", "pl"]) for (const b of [BOY[0], BOY[1]]) {
    const { p, c, hata } = await sayfa(b, { dil });
    await hayat(p, `${dil}-${b[0]}`, "usta", 31);
    const metin = await p.evaluate(() => document.body.innerText);
    assert.doesNotMatch(metin, /\b(ve|bir|için|gün)\b/, dil);
    assert.equal(await p.evaluate(() => document.documentElement.lang), dil);
    assert.deepEqual(hata, [], dil);
    await c.close();
    tamam(`a whole life in ${dil} at ${b[0]}`);
  }
  {
    // Every real save of the first edition, three at a time, on its own key.
    for (let i = 0; i < eskiler.length; i += 3) {
      const uc = eskiler.slice(i, i + 3);
      const { p, c, hata } = await sayfa(BOY[0], { kayit: Object.fromEntries(uc.map((x, k) => [`tariklab.son100.pov.v1.slot${k + 1}`, x.raw])) });
      await bak(p, "menu with old saves");
      for (const [k, x] of uc.entries()) {
        const oku = () => p.evaluate((m) => localStorage.getItem(`tariklab.son100.pov.v1.slot${m}`), k + 1);
        await p.locator(`[data-ac="${k + 1}"]`).click();
        await bak(p, x.ad);
        assert.equal(await oku(), x.raw, `${x.ad}: opening writes nothing`);
        if (x.beklenen.ending) assert.equal(await p.locator("main.bitis.eski").count(), 1, x.ad);
        else {
          assert.equal(await p.locator("main.listeyaz").count(), 1, x.ad);
          if (!i && k === 1) await kare(p, "eski-kayit");
          for (let m = 0; m < 3; m += 1) await p.locator('[data-liste][aria-pressed="false"]').first().click();
          await p.click('[data-is="listeTamam"]');
          assert.deepEqual(JSON.parse(await oku()).eski.kayit, JSON.parse(x.raw), `${x.ad}: the original is inside`);
        }
        await p.reload();
        await p.waitForSelector("h1");
      }
      assert.deepEqual(hata, []);
      await c.close();
    }
    tamam(`${eskiler.length} real saves of the first edition open, go on and keep their original`);
  }
  {
    const { p, c, hata } = await sayfa(BOY[0], { yas: null, hareket: null, kayit: { "tariklab.nextwave.son-100-gun.slot1": "{}", "tariklab.son100.pov.v1.slot2": "broken" } });
    await p.click('[data-is="yeni"]');
    assert.equal(await p.locator("main.yas").count(), 1, "the question of age comes first");
    await bak(p, "age");
    await kare(p, "yas");
    await p.click('[data-is="yasTamam"]');
    await p.click('[data-hayat="cevirmen"]');
    await p.click('[data-is="basla"]');
    // Motion is on: the canvas draws, and a full disk is said and can be tried again.
    await p.waitForTimeout(500);
    assert.ok(await p.evaluate(() => { const t = document.querySelector("canvas"), v = t.getContext("2d").getImageData(0, 0, t.width, t.height).data; return v.some((x) => x); }), "the scene moves");
    await p.evaluate(() => { Storage.prototype.eski = Storage.prototype.setItem; Storage.prototype.setItem = () => { throw new Error("full"); }; });
    await p.locator(".secim button").first().click();
    await p.waitForSelector(".hata");
    await p.evaluate(() => { Storage.prototype.setItem = Storage.prototype.eski; });
    await p.click('[data-is="kaydet"]');
    assert.equal(await p.locator(".hata").count(), 0);
    assert.equal(await p.evaluate(() => JSON.parse(localStorage.getItem("tariklab.son100.pov.v1.slot1")).gunluk.length), 1);
    assert.deepEqual(await p.evaluate(() => [localStorage.getItem("tariklab.son100.pov.v1.slot2"), localStorage.getItem("tariklab.nextwave.son-100-gun.slot1")]), ["broken", "{}"], "what cannot be read is left alone");
    assert.deepEqual(hata, []);
    await c.close();
    tamam("age, motion, a full disk, saves nobody can read");
  }
  {
    const { p, c } = await sayfa(BOY[5]);
    await p.keyboard.press("Tab");
    await p.click('[data-is="yeni"]');
    await p.click('[data-hayat="usta"]');
    await p.click('[data-is="basla"]');
    await p.keyboard.press("2");
    assert.equal(await p.locator("main.sonuc").count(), 1, "the numbers choose");
    assert.equal(await p.evaluate(() => document.activeElement.tagName), "H1", "a new screen is read from its heading");
    await c.close();
    tamam("keyboard");
  }
} finally {
  await tarayici.close();
  sunucu.close();
}
