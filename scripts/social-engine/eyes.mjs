// A player who cannot read. It sees what a hand would reach for (the golden button, the golden option, the card with the
// flag, the cross in the corner) and never a word: no text is looked at, and the world is only read afterwards, to see
// what came of it. If this player gets through the first day, the marks on the screen are enough.
import assert from "node:assert/strict";
import { join } from "node:path";

/** What the eye falls on next: a selector to press, or "" to wait. Runs in the page and reads no text. */
const next = () => {
  const seen = (e) => {
      if (!e || e.closest("[hidden]")) return false;
      const r = e.getBoundingClientRect(),
        s = getComputedStyle(e);
      return r.width > 0 && r.height > 0 && s.visibility !== "hidden" && Number(s.opacity) > 0.2;
    },
    one = (q) => [...document.querySelectorAll(q)].find(seen);
  if (seen(document.querySelector("#talk"))) {
    // gold first; a page of choices with no door out has to be answered; otherwise the door
    if (one("#talk .lead")) return "#talk .lead";
    if (one("#talk .out")) return document.querySelectorAll("#talk-opts button").length > 1 && !one("#talk .out") ? "" : "#talk .out";
    return one("#talk-opts button") ? "#talk-opts button:first-child" : "";
  }
  if (one("#panel .x")) return "#panel .x";
  if (seen(document.querySelector("#sleep"))) return "";
  const card = document.querySelector("#goal"),
    button = document.querySelector("#prompt"),
    near = !!card.querySelector("em") && !card.querySelector("em").lastChild?.nodeValue; // no number by the flag: it is right here
  if (seen(button) && !button.classList.contains("idle")) {
    if (button.classList.contains("way-on")) return document.querySelector("#prompt img").src === window.__flag ? "#prompt" : "";
    if (near) return "#prompt";
  }
  return card.querySelector("em") ? "#goal" : "";
};

export async function eyesOnly(browser, base, out) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true }),
    page = await ctx.newPage(),
    errs = [];
  page.on("pageerror", (e) => errs.push(String(e.message)));
  await page.goto(`${base}?qa=1`);
  await page.waitForFunction(() => window.__se);
  await page.tap("#new");
  await page.tap("#quick"); // the big golden one
  await page.waitForFunction(() => window.__se.world());
  const read = () =>
    page.evaluate(() => {
      const w = window.__se.world(),
        p = w.player;
      return { m: window.__se.minute() - 420, met: Object.keys(p.met).length, money: p.money, at: p.opening?.at ?? "-", heat: p.law.heat, envelope: !!p.opening?.f.zarf, story: !!p.story.nuri && p.story.nuri.at !== "nuri1", talk: !!w.convo, day: ["out", "met", "tea", "ate"].filter((g) => p.done[`g:${g}`]) };
    });
  // the flag on the card is the one on the button that means "take me there"
  await page.waitForFunction(() => document.querySelector("#goal img"));
  await page.evaluate(() => (window.__flag = document.querySelector("#goal img").src));
  const mark = {},
    purse = (await read()).money;
  let presses = 0;
  await page.evaluate(() => window.__se.speed(3));
  const end = Date.now() + 210000;
  let s = await read();
  while (Date.now() < end) {
    s = await read();
    if (s.talk) mark.person ??= s.m;
    if (s.at !== "kapi") mark.choice ??= s.m;
    if (s.money > purse) mark.money ??= s.m;
    if (s.at === "nuri" || (s.at === "" && mark.choice !== undefined)) mark.risk ??= s.m; // answered Cemo, one way or the other
    if (s.story) mark.story ??= s.m;
    if (s.day.length === 4) break;
    const q = await page.evaluate(next);
    if (q) {
      await page.tap(q, { timeout: 4000 }).catch(() => {});
      presses++;
    }
    await page.waitForTimeout(q ? 260 : 160);
  }
  mark.day = s.m;
  await page.screenshot({ path: join(out, "eyes-only.png") });
  assert.deepEqual(s.day, ["out", "met", "tea", "ate"], `the first day's goals, met by marks alone (${JSON.stringify({ s, mark, presses })})`);
  // a game minute is a second at the ordinary pace
  assert.ok(mark.person <= 60, `somebody within the first minute (${mark.person} s)`);
  assert.ok(mark.choice <= 180, `a choice within three (${mark.choice} s)`);
  for (const k of ["money", "risk", "story"]) assert.ok(mark[k] <= 600, `${k} within ten (${mark[k]} s)`);
  assert.deepEqual([...errs, ...(await page.evaluate(() => window.__se.errors()))], []);
  await ctx.close();
  return { ...mark, presses };
}
