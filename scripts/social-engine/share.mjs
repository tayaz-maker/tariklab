// A picture handed over, the way a hand does it: run by bot.mjs. On a desk the card and the film of a life come down as
// files of the promised size; on a telephone they go to the telephone's own sheet; photograph mode gives a moving picture
// too. What winds the GIF is fetched when it is first asked for, and not a moment sooner.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { SIZES, audit } from "./phone.mjs";
import { life } from "./road.mjs";

/** The largest GIF a message will carry without squeezing it. */
const MOST = 2_000_000;
/** Width, height and the number of pictures of a GIF, read off the file itself. */
function gif(buf) {
  assert.equal(buf.subarray(0, 6).toString("latin1"), "GIF89a");
  const w = buf.readUInt16LE(6),
    h = buf.readUInt16LE(8);
  let n = 0;
  for (let i = 0; i < buf.length - 7; i++) if (buf[i] === 0x21 && buf[i + 1] === 0xf9 && buf[i + 2] === 4 && buf[i + 7] === 0) n++;
  assert.equal(buf.at(-1), 0x3b, "the file is whole");
  return { w, h, n };
}
const png = (buf) => {
  assert.equal(buf.subarray(1, 4).toString("latin1"), "PNG");
  return { w: buf.readUInt32BE(16), h: buf.readUInt32BE(20) };
};

export async function shareChecks(browser, base, out) {
  const report = {};
  // ---- at a desk: files ----
  {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 760 }, acceptDownloads: true }),
      { page, errs, se } = await life(ctx, base, false),
      asked = [];
    page.on("request", (r) => /\/gif-[\w-]+\.js$/.test(r.url()) && asked.push(r.url()));
    await se(() => {
      const w = window.__se.world(),
        p = w.player;
      for (const id of ["cemil", "nuri", "cansu", "hatice", "zeki"]) p.met[id] = { n: 5, day: 0, facts: 1, small: 0, news: 0 };
      p.done.errand = 14;
      p.story.nuri = { at: "", wait: 0, end: "kurtuldu", f: {} };
      window.__se.open("pause");
    });
    await page.click('#panel [data-a="share"]');
    await page.waitForSelector(".send .pane img", { timeout: 20000 });
    const down = async (name) => {
      const [d] = await Promise.all([page.waitForEvent("download", { timeout: 20000 }), page.click('[data-send="indir"]')]);
      await d.saveAs(join(out, name));
      return [d.suggestedFilename(), readFileSync(join(out, name))];
    };
    const [cardName, card] = await down("life-card.png");
    assert.match(cardName, /^yolcu-\d+-gun\.png$/);
    assert.deepEqual(png(card), { w: 1080, h: 1350 });
    assert.equal(asked.length, 0, "the GIF winder has not been fetched for a card");
    await page.click('[data-send="film"]');
    await page.waitForSelector(".send .wait .bar", { timeout: 5000 });
    await page.waitForSelector(".send .pane img", { timeout: 90000 });
    const [filmName, film] = await down("life-film.gif"),
      f = gif(film);
    assert.match(filmName, /\.gif$/);
    assert.ok(film.length < MOST, `${film.length} bytes`);
    assert.ok(f.n >= 24 && Math.abs(f.w / f.h - 0.8) < 0.01 && f.w >= 432, JSON.stringify(f));
    assert.equal(asked.length, 1, "and once when it was needed");
    report.film = { ...f, bytes: film.length };
    await page.screenshot({ path: join(out, "life-desk.png") });
    // let go of half way: nothing is left running, and the game goes on
    await page.click('#panel [data-a="close"]');
    await page.waitForSelector("#panel", { state: "hidden" });
    await se(() => window.__se.open("pause"));
    await page.click('#panel [data-a="share"]');
    await page.click('[data-send="film"]');
    await page.waitForTimeout(500);
    await page.click('#panel [data-a="close"]');
    const t0 = await se(() => window.__se.minute());
    await page.waitForFunction((t) => window.__se.minute() > t, t0, { timeout: 8000 });
    // ---- a photograph that moves, by night in the rain ----
    await se(() => window.__se.open("photo"));
    await page.click('#photo-weather [data-w="rain"]');
    await se(() => {
      const i = document.querySelector("#photo-tod");
      i.value = "1290";
      i.dispatchEvent(new Event("input", { bubbles: true }));
    });
    await page.click("#photo-gif");
    await page.waitForSelector(".send .pane img", { timeout: 90000 });
    const [, moment] = await down("moment.gif"),
      g = gif(moment);
    assert.ok(moment.length < MOST && g.n >= 16, `${moment.length} bytes, ${JSON.stringify(g)}`);
    report.moment = { ...g, bytes: moment.length };
    await page.click('#panel [data-a="close"]');
    assert.ok(await page.isVisible("#photo"), "back to the photograph, not to the street");
    await page.click("#photo-exit");
    // ---- the end of a life offers it too ----
    await se(() => (window.__se.world().over = "21 Nisan 2017 gecesi bir kavgada bıçaklanarak hayatını kaybetti."));
    await page.waitForSelector('#panel [data-a="share"]', { timeout: 15000 });
    await page.screenshot({ path: join(out, "life-over.png") });
    await page.click('#panel [data-a="share"]');
    await page.waitForSelector(".send .pane img", { timeout: 20000 });
    await page.click('#panel [data-a="close"]');
    await page.waitForSelector('#panel [data-a="quit"]', { timeout: 8000 }); // and one is back where one was
    assert.deepEqual(errs, []);
    await ctx.close();
  }
  // ---- in the hand: the telephone's own sheet ----
  {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
    // the browser under test has no sheet to open, so what would be handed to it is written down
    await ctx.addInitScript(() => {
      window.__sent = [];
      navigator.canShare = (d) => !!d?.files?.length && d.files.every((f) => f instanceof File);
      navigator.share = async (d) => {
        if (!navigator.userActivation?.isActive) throw new DOMException("no finger", "NotAllowedError");
        window.__sent.push({ files: d.files.map((f) => ({ name: f.name, type: f.type, size: f.size })), text: d.text, title: d.title });
      };
    });
    const { page, errs, se } = await life(ctx, base, true),
      problems = [];
    let looked = 0;
    const look = async (label) => {
      await page.waitForTimeout(260);
      for (const [width, height] of SIZES) {
        await page.setViewportSize({ width, height });
        await page.waitForTimeout(60);
        looked++;
        for (const b of await se(audit)) problems.push(`${label} at ${width}×${height}: ${b}`);
      }
      await page.setViewportSize({ width: 390, height: 844 });
    };
    await se(() => window.__se.open("pause"));
    await page.tap('#panel [data-a="share"]');
    await page.waitForSelector(".send .pane img", { timeout: 20000 });
    await look("a card to send");
    await page.screenshot({ path: join(out, "life-phone.png") });
    await page.tap('[data-send="paylas"]');
    await page.waitForFunction(() => window.__sent.length === 1, null, { timeout: 4000 });
    await page.tap('[data-send="film"]');
    await page.waitForSelector(".send .wait .bar", { timeout: 5000 });
    await page.waitForSelector(".send .pane img", { timeout: 90000 });
    await look("a film to send");
    await page.tap('[data-send="paylas"]');
    await page.waitForFunction(() => window.__sent.length === 2, null, { timeout: 4000 });
    const sent = await se(() => window.__sent);
    assert.deepEqual(sent.map((s) => s.files[0].type), ["image/png", "image/gif"]);
    assert.ok(sent.every((s) => s.files[0].size > 20000 && s.files[0].size < MOST && /tariklab\.com\/oyna\/social-engine/.test(s.text)), JSON.stringify(sent));
    await page.tap('#panel [data-a="close"]');
    // a photograph taken on a telephone goes the same way
    await se(() => window.__se.open("photo"));
    await page.waitForTimeout(300);
    await page.tap("#photo-save");
    await page.waitForSelector(".send .pane img", { timeout: 20000 });
    await look("a photograph to send");
    await page.tap('[data-send="paylas"]');
    await page.waitForFunction(() => window.__sent.length === 3, null, { timeout: 4000 });
    assert.deepEqual(problems, []);
    assert.deepEqual(errs, []);
    report.looked = looked;
    await ctx.close();
  }
  return report;
}
