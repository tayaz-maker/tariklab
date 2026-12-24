import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createNewGame } from "../public/games/tc-sim/js/state.js";
import { MARKET, spendLifestyle } from "../public/games/tc-sim/js/wealth.js";
import { AREAS, SECTIONS, parentOf, renderAreaBar, renderNavigation, renderTabs, sectionName } from "../public/games/tc-sim/js/ui-shell.js";
import { MENU_PRIMARY, MENU_REST, NAVIGATION_ITEMS, PHONE_APPS, PHONE_GROUPS, WATCH_APPS } from "../public/games/tc-sim/js/navigation.js";
import { TELEFONDAN, bildirimler, hizliArama, telefonGovdesi, telefonHtml, telefonSimgesi, telefonTuru } from "../public/games/tc-sim/ekran/telefon.js";
import { IHTIMALLER, geriDonus, kumarHesabi, kumarHtml } from "../public/games/tc-sim/ekran/kumar.js";
import { igneler } from "../public/games/tc-sim/ekran/ev.js";
import { renderDaramcikShelf } from "../public/games/tc-sim/js/daramcik-tc.js";

const money = (value) => `${value} TL`;
const views = (html) => [...html.matchAll(/data-view="([a-z]+)"/g)].map((m) => m[1]);
const life = (date = "2027-01-01") => { const s = createNewGame({ seed: 41, name: "Telefon" }); s.time.date = date; s.events.active = null; s.events.queue = []; return s; };

test("the telephone is of its time and always holds the same things", () => {
  for (const [date, kind, sign] of [["1983-05-02", "ev", "telefon"], ["1993-12-31", "ev", "telefon"], ["1994-01-01", "tus", "cep"], ["2007-12-31", "tus", "cep"], ["2008-01-01", "akilli", "cep"], ["2029-06-01", "akilli", "cep"]]) {
    const s = life(date), html = telefonHtml(s, { money });
    assert.equal(telefonTuru(s), kind, date); assert.equal(telefonSimgesi(s), sign, date);
    assert.deepEqual(views(html).toSorted(), [...PHONE_APPS].toSorted(), `${date}: every app once`);
    assert.ok(telefonGovdesi(s, "banks", "").includes('data-view="telefon"'), "an open app leads back to the home page");
    assert.ok(telefonGovdesi(s, "telefon", "").includes('data-view="dashboard"'), "the home page leads back into the room");
  }
});

test("menu and telephone share the screens without a double, and only the search of the menu knows the apps", () => {
  assert.deepEqual([...MENU_PRIMARY, ...MENU_REST, ...PHONE_APPS, ...WATCH_APPS].toSorted(), NAVIGATION_ITEMS.map((i) => i.view).toSorted());
  assert.deepEqual(AREAS.flat().toSorted(), NAVIGATION_ITEMS.map((i) => i.view).filter((v) => !["settings", "saves"].includes(v)).toSorted());
  for (const { view } of NAVIGATION_ITEMS) for (const lang of ["tr", "en", "pl"]) assert.ok(SECTIONS[view] && sectionName(view, lang).length > 1, view);
  const html = renderNavigation("banks", { badges: { telefon: 3 } }), hidden = html.slice(html.indexOf('<div class="nav-phone" hidden>'), html.indexOf("data-nav-empty"));
  assert.deepEqual(views(hidden), [...PHONE_APPS, ...WATCH_APPS]);
  assert.deepEqual(views(html.replace(hidden, "")), [...MENU_PRIMARY, ...MENU_REST]);
  assert.equal(html.match(/is-active/g).length, 1); assert.match(html, /is-area[^>]*data-view="telefon"/);
  for (const app of PHONE_APPS) {
    assert.equal(parentOf(app), "telefon");
    assert.deepEqual(views(renderTabs(app)), ["telefon", ...PHONE_GROUPS.find((g) => g.includes(app))]);
    assert.match(renderAreaBar(app), /data-view="telefon" class="is-on"/);
  }
  assert.equal(parentOf("finance"), "dashboard"); assert.equal(renderTabs("telefon"), "");
});

test("the room shows one sign, the telephone tells the rest, urgent things first; reading changes nothing", () => {
  const s = life(); s.time.absoluteWeek = 41;
  for (const person of s.people) person.social.lastMeaningfulContactWeek = 1;
  s.finances.arrears = 900; s.flags.gamblingWeeks = 2;
  const before = JSON.stringify(s), calls = hizliArama(s, ["anne"]), notes = bildirimler(s, { money, urgent: 2, calls, limit: 9 });
  assert.equal(notes[0].git, "finance"); assert.equal(notes[0].acil, true); assert.equal(notes[1].git, "inbox");
  assert.ok(notes.some((n) => n.kisi) && notes.some((n) => n.git === "kumar"));
  assert.equal(bildirimler(s, { money, urgent: 2, calls }).length, 3);
  assert.equal(calls.length, 4); assert.ok(!calls.some((c) => c.person.id === "anne"), "nobody rings the next room");
  const signs = igneler(notes); assert.equal(signs.length, 1); assert.equal(signs[0].git, "telefon"); assert.equal(signs[0].acil, true);
  assert.deepEqual(igneler([]), []);
  s.people.find((p) => p.id === calls[0].person.id).deceased = true;
  assert.ok(!hizliArama(s, []).some((c) => c.person.deceased)); s.people.find((p) => p.id === calls[0].person.id).deceased = undefined;
  telefonHtml(s, { money, calls, notes, todo: [{ id: "call-anne", title: "Anneni ara", detail: "Stres −3" }] });
  assert.equal(JSON.stringify(s), before);
  s.time.date = "1985-01-01"; assert.ok(!bildirimler(s, { money, limit: 9 }).some((n) => n.git === "kumar"), "no text messages before mobiles");
});

test("what the telephone offers to settle are ordinary weekly decisions", () => {
  const rules = ["time", "icra"].map((name) => readFileSync(`public/games/tc-sim/js/${name}.js`, "utf8")).join("");
  for (const id of TELEFONDAN) assert.ok(rules.includes(`id: "${id}"`), id);
  const html = telefonHtml(life(), { money, todo: [{ id: "call-anne", title: "<b>Anne</b>", detail: "Stres −3" }] });
  assert.match(html, /data-decision="call-anne"/); assert.ok(!html.includes("<b>Anne</b>"), "titles are escaped");
});

test("the printed odds are the rule of the game, and the sum is what the account says", () => {
  assert.equal(IHTIMALLER.reduce((sum, [, share]) => sum + share, 0), 100); assert.equal(geriDonus, 82);
  const seen = new Map(IHTIMALLER.map(([times]) => [times, 0])), rounds = 6000;
  for (let seed = 1; seed <= rounds; seed += 1) {
    const s = { ...life() }; s.meta = { ...s.meta, rngState: (seed * 2654435761) >>> 0 }; s.player.age = 27; s.finances.balance = 100000;
    const result = spendLifestyle(s, "betting"); assert.ok(result.ok, result.reason);
    const times = result.payout / MARKET.betting.cost; assert.ok(seen.has(times), `x${times}`); seen.set(times, seen.get(times) + 1);
    if (seed === 1) { assert.equal(kumarHesabi(s), result.payout - MARKET.betting.cost); assert.match(kumarHtml(s, { money, bets: "", tables: "" }), /1 kez oynadın/); }
  }
  for (const [times, share] of IHTIMALLER) assert.ok(Math.abs(seen.get(times) / rounds * 100 - share) < 2, `x${times}: ${seen.get(times)}`);
  assert.match(kumarHtml(life(), { money, bets: "", tables: "" }), /Hiç oynamadın/);
});

test("the back room and the races stand on the gambling screen and are gone from the neighbourhood shelf", () => {
  const s = life(), escapeText = (x) => String(x), sections = (html) => [...html.matchAll(/data-section="([a-z]+)"/g)].map((m) => m[1]);
  const all = sections(renderDaramcikShelf(s, { escapeText })), bets = ["kumar", "ganyan"];
  const here = sections(renderDaramcikShelf(s, { escapeText, only: bets })), there = sections(renderDaramcikShelf(s, { escapeText, without: bets }));
  assert.deepEqual(here, bets); assert.deepEqual([...here, ...there].toSorted(), all.toSorted());
});

test("the device and its page are drawn by one stylesheet that is loaded last", () => {
  const html = readFileSync("public/games/tc-sim/index.html", "utf8");
  assert.ok(html.indexOf("telefon.css") > html.indexOf("daramcik.css"));
  const css = readFileSync("public/games/tc-sim/telefon.css", "utf8");
  for (const app of PHONE_APPS) assert.ok(css.includes(`.u-${app} `), app);
});
