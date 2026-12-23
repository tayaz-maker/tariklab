// What a campaign remembers of its years, and what the shared pictures make of
// it. The pictures themselves are drawn and read in scripts/hanedanian-browser.mjs.
import test from "node:test";
import assert from "node:assert/strict";

globalThis.localStorage = { getItem: () => "tr", setItem() {}, removeItem() {} };
const base = "../public/games/hanedanian/";
const { createGame, dispatch, validateState, PLAYER } = await import(`${base}engine.js`);
const { landRow, ownersIn } = await import(`${base}state.js`);
const { encodeSave, decodeSave } = await import(`${base}save.js`);
const { filmYears, FILM_LIMIT } = await import(`${base}share.js`);
const { endWords, endSheet, reignsOf } = await import(`${base}sheets.js`);
const { plainName } = await import(`${base}gallery.js`);
const { stream } = await import(`${base}world.js`);
const { playYear, runCampaign } = await import("./hanedanian-campaign-probe.mjs");

const copy = (s) => JSON.parse(JSON.stringify(s));
const log = () => ({ orders: 0, choices: 0, refused: 0 });
const turn = (s, random) => {
  playYear(s, "council", random, log());
  if (!s.pending.length && !s.result) dispatch(s, { type: "endYear" });
};

test("every year keeps who owned which province and who led us, and the row reads back as the same map", () => {
  const s = createGame({ seed: "TL-RECORD", difficulty: "easy" }),
    random = stream("record");
  let guard = 0;
  while (s.year < 45 && !s.result && guard++ < 400) {
    const before = s.year;
    turn(s, random);
    if (s.year === before) continue;
    const last = s.history[s.history.length - 1];
    assert.equal(last.y, s.year);
    assert.match(last.o, /^[.0-9a-zA-Z]{42}$/);
    assert.deepEqual(ownersIn(s, last.o), s.ils.map((il) => il.owner));
    assert.equal(last.r, s.houses[PLAYER].ruler);
  }
  assert.ok(s.history.length > 25);
  assert.equal(new Set(s.history.map((h) => h.y)).size, s.history.length, "one row a year");
  // The whole record weighs little beside the campaign.
  const weight = JSON.stringify(s.history.map(({ o, r }) => ({ o, r }))).length;
  assert.ok(weight < s.history.length * 75, `${weight} letters`);
});

test("a save from before the record opens, goes on and is recorded from then on", () => {
  const s = createGame({ seed: "TL-OLDER", difficulty: "easy" }),
    random = stream("older");
  while (s.year < 12) turn(s, random);
  for (const row of s.history) {
    delete row.o;
    delete row.r;
  }
  const back = decodeSave(encodeSave(s)).state;
  assert.deepEqual(validateState(back), { ok: true, errors: [] });
  const year = back.year;
  while (back.year < year + 6 && !back.result) turn(back, random);
  assert.deepEqual(back.history.filter((h) => h.o).map((h) => h.y), back.history.filter((h) => h.y > year).map((h) => h.y));
  assert.deepEqual(validateState(decodeSave(encodeSave(back)).state), { ok: true, errors: [] });
});

test("a row nobody can read is refused, not drawn", () => {
  const good = createGame({ seed: "TL-ROWS" });
  assert.ok(validateState(good).ok);
  for (const spoil of [(h) => (h.o = h.o.slice(1)), (h) => (h.o = "?".repeat(42)), (h) => (h.o = 7), (h) => (h.r = "p9999"), (h) => (h.y = 0), (h) => (h.y = good.year + 1)]) {
    const s = copy(good);
    spoil(s.history[0]);
    assert.equal(validateState(s).ok, false, String(spoil));
  }
});

test("the film shows every year once, closes with the real end and never outgrows itself", () => {
  for (const seed of ["TL-FILM-1", "TL-FILM-2", "TL-FILM-3"]) {
    const s = runCampaign(seed, { policy: "council" }).state,
      years = filmYears(s),
      last = years[years.length - 1];
    assert.equal(years[0].year, 1);
    assert.ok(years.every((y, i) => !i || y.year > years[i - 1].year), "years run forward");
    assert.deepEqual([last.year, last.row, last.votes], [s.result.year, landRow(s), s.result.votes]);
    assert.ok(years.every((y) => y.ruler && s.people[y.ruler]), "somebody leads the house in every picture");
    // Free play can last for centuries; the first and the last year stay in.
    const long = copy(s);
    long.result.year = long.year = 900;
    long.history = Array.from({ length: 899 }, (_, i) => ({ ...s.history[i % s.history.length], y: i + 1 }));
    const some = filmYears(long);
    assert.ok(some.length <= 120 && some.length > 90, `${some.length} pictures`);
    assert.deepEqual([some[0].year, some[some.length - 1].year], [1, 900]);
  }
  assert.equal(FILM_LIMIT, 2_000_000);
});

test("reigns follow one another without a gap, and the end is told in the same words everywhere", () => {
  for (const [seed, policy] of [["TL-FILM-1", "council"], ["TL-FILM-1", "human"], ["TL-FILM-3", "human"]]) {
    const s = runCampaign(seed, { policy }).state,
      reigns = reignsOf(s),
      sheet = endSheet(s),
      words = endWords(s);
    assert.equal(reigns[0].from, 1);
    reigns.forEach((r, i) => assert.ok(r.to >= r.from && (!i || r.from >= reigns[i - 1].to), `${r.p.name} ${r.from}–${r.to}`));
    assert.equal(reigns[reigns.length - 1].to, s.result.year);
    assert.equal(sheet.title, words.title);
    assert.equal(words.win, s.result.type === "win");
    assert.match(sheet.body, /data-action="share"/, "the door to the pictures is in the last window");
    for (const r of reigns) assert.ok(sheet.body.includes(`<small>${r.from}–${r.to}</small>`));
  }
});

test("file names are plain on every system", () => {
  assert.deepEqual(["Yazhan", "Kutluoğlu", "IŞIK İli", "Żółć Łąka", "  ", "日本"].map(plainName), ["yazhan", "kutluoglu", "isik-ili", "zolc-laka", "hane", "hane"]);
});
