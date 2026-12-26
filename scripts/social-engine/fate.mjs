// How a life may end and what is on the wrist, done with a finger: run by bot.mjs and tour.mjs. The live pulse at the foot of the screen, every
// page of the watch, the bench where one is bought; every single word about one's own life and every last chance, on the smallest screens; a sign
// that stops the days that are being let go by; an end that is read, and is not undone; the places with a name of their own, and a closed envelope.
import assert from "node:assert/strict";
import { join } from "node:path";
import { OLUM, SON_AKSAM, TEDAVI } from "../../src/games/social-engine/world/body/fate.ts";
import { ADRES } from "../../src/games/social-engine/world/street/semt.ts";
import { BULAS } from "../../src/games/social-engine/world/body/bulas.ts";
import { SAYFALAR } from "../../src/games/social-engine/sim/body/saat.ts";
import { SERVICES } from "../../src/games/social-engine/world/map.ts";
import { SIZES, audit } from "./phone.mjs";
import { life } from "./road.mjs";
import { misread } from "./worst.mjs";

const SMALL = [[320, 568], [667, 375]],
  REST = 320, // a stop takes no answer before this (ui/time/time.ts)
  DAY = 1440;

export async function fateChecks(browser, base, out) {
  const report = {},
    problems = [];
  let looked = 0;
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true }),
    { page, errs, se } = await life(ctx, base, true),
    look = async (label, picture = "", sizes = SIZES) => {
      await page.waitForTimeout(sizes === SMALL ? 40 : 220);
      for (const [width, height] of sizes) {
        await page.setViewportSize({ width, height });
        await page.waitForTimeout(sizes === SMALL ? 30 : 70);
        looked++;
        for (const b of [...(await se(audit)), ...(await se(misread))]) problems.push(`${label} at ${width}×${height}: ${b}`);
      }
      await page.setViewportSize({ width: 390, height: 844 });
      if (picture) await page.screenshot({ path: join(out, `fate-${picture}.png`) });
    },
    shut = async () => {
      for (let i = 0; i < 4 && (await page.locator("#panel").isVisible()); i++) {
        await page.keyboard.press("Escape");
        await page.waitForTimeout(80);
      }
    },
    /** To another minute, standing somewhere, with nobody in the way. */
    to = async (m, at, more = {}) => {
      await se(() => {
        const w = window.__se.world();
        w.player.career.at = null;
        w.convo = w.fight = w.chase = null;
        if (document.querySelector("#panel .an") && !document.querySelector("#panel").hidden) window.__se.open("mesai");
      });
      await shut();
      await se(([m, at, more]) => {
        const w = window.__se.world(),
          p = w.player;
        w.tick = (m - 300) * 20 - 4;
        delete w.eco.lev;
        w.over = null;
        w.toast = null;
        w.weather = { kind: "clear", from: 0, to: 0 };
        Object.assign(p, { held: null, sleepUntil: 0, seat: null, on: null, hunger: 10, energy: 90, money: 4000, x: at[0], y: at[1] });
        Object.assign(p.rent, { owed: 0, due: m + 90000 });
        window.__sus();
        p.service.st = "yapti";
        if (p.omur) {
          p.omur.acik = [];
          p.omur.f.koru = 1e9;
        }
        if (p.saat) Object.assign(p.saat, { yer: "bilek", sarj: 90, x: at[0], y: at[1] });
        Object.assign(p, more);
      }, [m, at, more]);
      // the minute that was set, not one more than whatever is read after it: something may come up in it and hold the clock
      await page.waitForFunction((m) => window.__se.minute() >= m, m, { timeout: 20000 });
    },
    counter = async (svc) => {
      await se((s) => window.__se.open(`svc:${s}`), svc);
      await page.waitForTimeout(120);
      const t = await page.textContent("#panel");
      assert.doesNotMatch(t, /[{}]|undefined|NaN/, svc);
      return t;
    },
    press = async (id) => {
      await page.locator(`#panel [data-svc="${id}"]`).tap();
      await page.waitForTimeout(140);
      return page.textContent("#panel");
    },
    noon = (d) => d * DAY + 12 * 60;

  // ---- a pulse at the foot of the screen, alive ----
  await to(noon(40), [20.5, 11.5]);
  const pulse = async () => Number(await page.textContent("#kol-nabiz"));
  const rest = await pulse();
  assert.ok(rest > 45 && rest < 110, `${rest} at rest`);
  assert.match(await page.textContent("#kol-alt"), /^\d\d:\d\d$/);
  await look("the street with a wrist in it", "sokak");
  await se(() => (window.__se.world().player.run = true));
  await se(() => (window.__se.world().chase = { units: [], at: [20, 11], from: 0, lost: 0, near: 0, need: 300, read: 0, seen: false, ticks: 0 }));
  await page.waitForFunction((r) => Number(document.querySelector("#kol-nabiz").textContent) > r + 12, rest, { timeout: 15000 });
  report.pulse = [rest, await pulse()];
  await se(() => (window.__se.world().chase = null));
  await page.locator("#kol-open").tap();
  await page.waitForSelector("#panel .kolsaat");
  assert.match(await page.textContent("#panel"), /Çark Bant/);
  // every page, on each of the three; what the plain one cannot do it says so
  for (const k of ["bant", "kosu", "usta"]) {
    await se((k) => Object.assign(window.__se.world().player.saat, { k, kayis: { bant: "siyah", kosu: "cim", usta: "neon" }[k], uyku: [410, 335, 455, 300, 470, 430, 395], adim: 5210, kal: 201, hi: 141, aktif: 22 }), k);
    for (const q of ["yuz", ...SAYFALAR.map((x) => x.id)]) {
      await page.locator(`#panel [data-kol="sayfa:${q}"]`).tap();
      await page.waitForTimeout(40);
      const t = await page.textContent("#panel .kol-ekran");
      assert.doesNotMatch(t, /[{}]|undefined|NaN/, `${k} ${q}`);
      assert.ok(t.length > 6, `${k} ${q} is empty`);
      if (k !== "kosu") await look(`${k}: ${q}`, k === "usta" ? `saat-${q}` : "", k === "usta" && ["nabiz", "uyku", "omur"].includes(q) ? SIZES : SMALL);
    }
  }
  await page.locator('#panel [data-kol="sayfa:nefes"]').tap();
  await page.locator('#panel .kol-ekran [data-kol="nefes"]').tap();
  assert.match(await page.textContent("#panel"), /Üç tur/);
  await page.locator('#panel [data-kol="cikar"]').tap();
  assert.match(await page.textContent("#panel"), /cebine koydun/);
  await look("switched off, in a pocket", "saat-kapali");
  await shut();
  await page.waitForFunction(() => document.querySelector("#kol-nabiz").textContent === "", null, { timeout: 4000 });
  await se(() => (window.__se.world().player.saat.k = ""));
  await page.locator("#kol-open").tap();
  assert.match(await page.textContent("#panel"), /Saatçi Nubar/);
  await look("a bare wrist", "saat-yok", SMALL);
  await shut();
  let d = 41;
  while ((d + 1) % 7 === 6 || (d + 1) % 7 === 0) d++;
  await to(noon(d), [17.5, 9.5]);
  assert.match(await counter("pasaj"), /Saatçi Nubar/);
  await press("go:saatci");
  await look("the bench under the stairs", "saatci");
  await press("al:kosu");
  assert.equal(await se(() => window.__se.world().player.saat.k), "kosu");
  await press("kayis:limon");
  // at home the old one lies in a drawer, and goes from there on to the telephone
  await shut();
  await se(() => (window.__se.world().player.saat.cekmece = ["bant"]));
  await to(noon(d) + 60, [10.5, 6.5]);
  await page.locator("#kol-open").tap();
  assert.match(await page.textContent("#panel"), /Çekmecede/);
  await look("a drawer", "saat-cekmece");
  await page.locator('#panel [data-kol="elden:0"]').tap();
  assert.equal(await se(() => window.__se.world().player.elden.items.at(-1).k), "kolbant");
  await se(() => window.__se.open("phone"));
  await shut();

  // ---- every word about one's own life there is, and every last chance ----
  let asked = 0;
  const scene = async (k, what, step, picture = "", sizes = SMALL) => {
    const text = await se(([k, what, step]) => {
      const w = window.__se.world(),
        p = w.player,
        m = window.__se.minute();
      p.career.at = null;
      p.omur.acik = [{ k, m0: m, at: m, n: step, left: 1, adim: what }];
      p.career.at = { k: "can", id: k, m, what, step };
      window.__se.open("mesai");
      return document.querySelector("#panel").textContent;
    }, [k, what, step]);
    assert.doesNotMatch(text, /[{}]|undefined|NaN/, `${k} ${what}`);
    assert.equal(/yaşama %\d/.test(text), what === "an" || what === "zarf", `${k} ${what}: ${text.slice(0, 160)}`);
    await look(`${k}, ${what} ${step}`, picture, sizes);
    asked++;
  };
  await to(noon(d + 1), [24.5, 20.5]);
  await se(() => {
    const p = window.__se.world().player;
    p.love.who = "elif";
    p.love.stage = 4;
    p.golge = { kirli: 0, oran: 0, gecti: [], cep: [-99, 0], boz: [-99, 0], rehin: [], sabri: { left: 1800, miss: 2, asked: -1 }, depo: null };
    Object.assign(p.saat, { k: "usta", yer: "bilek", sarj: 80 });
  });
  for (const [k, o] of Object.entries(OLUM)) {
    for (let i = 0; i < o.isaret.length; i++) await scene(k, "isaret", i, ["kalp", "tefeci", "soba"].includes(k) && !i ? `soz-${k}` : "", k === "kalp" ? SIZES : SMALL);
    await scene(k, k === "kanser" ? "zarf" : "an", 0, ["kalp", "bicak", "kask"].includes(k) ? `an-${k}` : "", k === "kalp" ? SIZES : SMALL);
  }
  await scene("kanser", "tedavi", 0);
  await scene("kanser", "gec", 0);
  await scene("yas", "isaret", 0, "son-aksam");
  assert.equal(asked, Object.values(OLUM).reduce((s, o) => s + o.isaret.length + 1, 3));
  assert.ok(SON_AKSAM && TEDAVI);
  report.asked = asked;
  await se(() => {
    const p = window.__se.world().player;
    p.golge = null;
    p.love.who = null;
    p.love.stage = 0;
  });

  // ---- a sign on the page of time: the days stop, say why, and wait ----
  await to((d + 2) * DAY + 9 * 60, [24.5, 20.5]);
  await se(() => {
    const p = window.__se.world().player;
    p.career.at = null;
    p.omur.acik = [{ k: "kalp", m0: window.__se.minute(), at: window.__se.minute() + 1500, n: 0, left: 1, adim: "isaret" }];
    p.phone.msgs = [];
  });
  await shut();
  await se(() => window.__se.open("zaman", "gec"));
  await page.locator('#panel [data-t="gec:hafta"]').tap();
  // an invitation on the way there is a stop as well: it is waved on, as anybody would who wants the week over with
  for (let i = 0; i < 12; i++) {
    await page.waitForFunction(() => document.querySelector("#panel > .gecis.dur"), null, { timeout: 60000 });
    if (await se(() => window.__se.world().player.career.at?.k === "can")) break;
    // a finger that was already on its way is not an answer (ui/time/time.ts), so each of them is read first; and it counts once, however slowly it goes
    const at = await se(() => window.__se.minute());
    for (let k = 0; k < 20 && (await se((at) => window.__se.minute() === at && window.__se.world().player.career.at?.k !== "can" && !!document.querySelector("#panel > .gecis.dur"), at)); k++) {
      await page.waitForTimeout(REST);
      await page.locator('#panel [data-t="surdur"]').first().tap({ timeout: 2000 }).catch(() => {});
      await page.waitForTimeout(100);
    }
  }
  assert.equal(await se(() => window.__se.world().player.career.at?.k), "can");
  await page.waitForTimeout(500);
  assert.match(await page.textContent("#panel"), /Bir işaret/);
  await look("a sign that stops the days", "zaman-dur");
  await page.locator('#panel [data-t^="is:"]').first().tap();
  await page.waitForTimeout(200);
  assert.ok(await se(() => window.__se.world().player.care.ills.some((q) => q.known)), "and the wise way gives it a name");
  await shut();

  // ---- the page of rest says which way a life may end ----
  await se(() => window.__se.open("pause"));
  assert.match(await page.textContent("#panel"), /Ömür/);
  await page.locator('#panel [data-a="omur:yasli"]').tap();
  assert.equal(await se(() => window.__se.world().player.omur.ayar), "yasli");
  await look("only of old age", "ayar", SMALL);
  await page.locator('#panel [data-a="omur:gercek"]').tap();
  await shut();

  // ---- the places with a name of their own ----
  for (const s of SERVICES.filter((q) => q.id in ADRES)) {
    const night = s.id === "sokhane" || s.id === "amhane";
    let at = d + 4;
    if (night) while ((at + 1) % 7 !== 4) at++; // a Friday
    await to(at * DAY + (night ? 23 : 12) * 60, [s.x, s.y]);
    if (s.id !== "sokhane") await page.waitForFunction((id) => window.__se.target()?.id === id, s.id, { timeout: 8000 });
    await page.screenshot({ path: join(out, `fate-yer-${s.id}.png`) });
    assert.ok((await counter(s.id)).includes(ADRES[s.id].ad), s.id);
    await look(`at ${s.id}`, `tezgah-${s.id}`, SMALL);
    const first = page.locator("#panel .svc [data-svc]:not([disabled]), #panel [data-svc]:not([disabled])").first();
    if (await first.count()) {
      const id = await first.getAttribute("data-svc");
      if (!id.startsWith("go:") && !(s.id === "amhane")) {
        await first.tap();
        await page.waitForTimeout(150);
        assert.doesNotMatch(await page.textContent("body"), /undefined|NaN/, `${s.id} ${id}`);
        if (s.id === "sokhane") await look("inside the cellar", "sokhane-ici", SMALL);
      }
    }
    await se(() => Object.assign(window.__se.world().player, { held: null, sleepUntil: 0 }));
    await shut();
  }
  await se(() => window.__se.open("map"));
  await page.waitForTimeout(200);
  await look("the big map with its new names", "harita");
  assert.match(await page.textContent("#panel"), /Amcıklı Yokuşu/);
  await shut();

  // ---- a closed envelope on the ground floor ----
  await to(noon(d + 9), [8.5, 9.4]);
  await se(() => {
    const p = window.__se.world().player,
      day = Math.floor(window.__se.minute() / 1440);
    p.love.who = "elif";
    p.love.stage = 4;
    p.bulas = ["belso", "klamidya", "frengi", "ucuk"].map((k) => ({ k, gun: day - 40, bas: 0, es: window.__se.minute() - 9000 }));
    p.done.tahlil = window.__se.minute() - 3 * 1440;
    p.care.f.muayene = -99;
  });
  if (!/Kapalı zarf/.test(await counter("saglik"))) await to(noon(d + 10), [8.5, 9.4]);
  assert.match(await counter("saglik"), /Kapalı zarf/);
  await press("sonuc");
  for (const k of Object.values(BULAS)) assert.ok((await page.textContent("#panel")).includes(k.ad), k.ad);
  await look("four names at once", "zarf");
  await press("soyle");
  await press("sag:belso");
  assert.ok(await se(() => window.__se.world().player.bulas.find((q) => q.k === "belso").ted > 0));

  // ---- an end that is read, and is not undone ----
  await to(noon(d + 12), [24.5, 20.5]);
  await se(() => {
    const w = window.__se.world(),
      p = w.player,
      m = window.__se.minute();
    p.omur.ihmal = [{ k: "kalp", m: m - 9000 }, { k: "kalp", m: m - 4000 }];
    p.stats.saglik = 4;
    p.bio.age = 88;
    p.saat.yer = "cep";
    p.omur.acik = [{ k: "kalp", m0: m, at: m, n: 0, left: 1, adim: "an" }];
    p.career.at = { k: "can", id: "kalp", m, what: "an", step: 0 };
  });
  await page.waitForSelector("#panel .an-yol", { timeout: 8000 });
  for (let i = 0; i < 40 && !(await se(() => !!window.__se.world().over)); i++) {
    await page.locator("#panel .an-yol [data-w^='yol:']").last().tap({ timeout: 2000 }).catch(() => {});
    await page.waitForTimeout(150);
    if (await se(() => !!window.__se.world().over)) break;
    await page.locator('#panel .an [data-w="kapat"]').tap({ timeout: 2000 }).catch(() => {}); // it went well once more
    await page.waitForTimeout(80);
    await se(() => {
      const w = window.__se.world(),
        p = w.player,
        m = window.__se.minute();
      Object.assign(p, { held: null, sleepUntil: 0 });
      p.stats.saglik = 4;
      p.omur.acik = [{ k: "kalp", m0: m, at: m, n: 0, left: 1, adim: "an" }];
      p.career.at = { k: "can", id: "kalp", m, what: "an", step: 0 };
      window.__se.open("mesai");
    });
  }
  assert.ok(await se(() => !!window.__se.world().over), "with the worst answers and no strength left it comes to an end");
  await page.waitForSelector("#panel .son .neden", { timeout: 15000 });
  const end = await page.textContent("#panel");
  assert.match(end, /Yeni hayat/);
  assert.match(end, /haber verildi/);
  assert.match(end, /112/);
  await look("the page a life ends on", "son");
  // it was written down as ended there and then: the page thrown away and opened again does not bring anybody back
  const kept = await se(() => Object.keys(localStorage).filter((k) => k.startsWith("tariklab.social-engine")).length);
  assert.ok(kept > 0);
  await page.reload();
  await page.waitForFunction(() => window.__se?.mode, null, { timeout: 30000 });
  await page.waitForTimeout(1500);
  // what it opens on is the page it ended on, with those who are left and what may come after it: not an hour in which nothing had happened yet
  await page.locator("#continue").tap();
  await page.waitForSelector("#panel .son .neden", { timeout: 20000 });
  assert.ok(await se(() => !!window.__se.world().over), "nobody goes on from an hour earlier");
  await page.screenshot({ path: join(out, "fate-acilis.png") });
  await ctx.close();
  return { ...report, looked, problems, errors: errs };
}
