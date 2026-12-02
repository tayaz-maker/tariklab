import test from "node:test";
import assert from "node:assert/strict";
import { createNewGame, getWeeklyActivityLimit, validateState } from "../public/games/tc-sim/js/state.js";
import { advanceWeek } from "../public/games/tc-sim/js/time.js";
import { deserializeState } from "../public/games/tc-sim/js/save.js";
import { isDetained } from "../public/games/tc-sim/js/risk-layer.js";
import { daramcikAct, daramcikMenu, processDaramcikWeek, renderDaramcikShelf } from "../public/games/tc-sim/js/daramcik-tc.js";

function game(seed = 7) {
  const state = createNewGame({ name: "Deniz", now: "2027-01-01T00:00:00.000Z", seed });
  state.events.active = null;
  state.events.queue = [];
  state.player.age = 27;
  state.finances.balance = 500000;
  return state;
}
const ok = (state, id) => {
  const result = daramcikAct(state, id);
  assert.ok(result.ok, `${id}: ${result.reason}`);
  assert.ok(validateState(state).ok, id);
  return result.message;
};
const week = (state) => {
  // Haftanın kendi olay kartları bu testin konusu değil.
  state.events.active = null;
  state.events.queue = [];
  const result = advanceWeek(state);
  assert.ok(result.ok, result.messages?.join(" "));
  return processDaramcikWeek(state);
};

test("the neighbourhood is a market shelf with every Social Engine counter", () => {
  const state = game();
  const ids = daramcikMenu(state).map((s) => s.id);
  for (const id of ["tekel", "eczane", "av", "ganyan", "silah", "gece", "kumar", "suc", "karakol", "avukat", "pazar", "hamam", "muhtar", "saha", "ibadet", "daire", "kedi", "tramvay"]) assert.ok(ids.includes(id), id);
  // TC SIM keeps its own exchange and banks; the jeweller desk is Boardworld-only
  assert.ok(!ids.includes("sarraf"));
  assert.equal(state.flags.daramcik, undefined);
});

test("going out costs one weekly time unit and the week's hours are counted", () => {
  const state = game();
  const used = state.weekly.used;
  ok(state, "buy:raki");
  ok(state, "use:raki");
  ok(state, "hamam:kese");
  ok(state, "kedi");
  assert.equal(state.weekly.used, used + 1);
  assert.ok(state.flags.daramcik.done.wkMin >= 85 + 10);
  const full = game();
  full.weekly.used = getWeeklyActivityLimit(full);
  assert.equal(daramcikAct(full, "kedi").ok, false);
});

test("a night of gambling, crime and the law resolves across weeks and survives a save", () => {
  const state = game(13);
  ok(state, "buy:bicak");
  ok(state, "rulet:kirmizi:0");
  ok(state, "bj:deal:0");
  if (state.flags.daramcik.gm.bj) ok(state, "bj:stand");
  ok(state, "poker:deal:0");
  ok(state, "poker:draw");
  ok(state, "at:0:1:0");
  assert.ok(state.flags.daramcik.gm.count >= 3);
  ok(state, "suc:gasp");
  assert.ok(state.flags.daramcik.law.heat >= 20);
  ok(state, "law:teslim");
  assert.ok(state.flags.daramcik.held);
  const reloaded = deserializeState(JSON.stringify(state));
  assert.ok(reloaded.ok, reloaded.error);
  assert.deepEqual(reloaded.state.flags.daramcik, state.flags.daramcik);
  let verdict = "";
  for (let i = 0; i < 12 && !verdict; i++) verdict = /Mahkeme/.test(week(state)) ? "yes" : "";
  assert.equal(verdict, "yes");
  assert.equal(state.flags.daramcik.law.charges.length, 0);
  assert.ok(validateState(state).ok);
});

test("long sentences become TC SIM detention weeks", () => {
  const state = game(5);
  ok(state, "kedi");
  const pk = state.flags.daramcik;
  pk.law.charges = [{ k: "gasp", m: 0, proof: 0.97 }, { k: "ticaret", m: 0, proof: 0.97 }];
  pk.law.sabika = 2;
  pk.law.heat = 30;
  ok(state, "law:teslim");
  for (let i = 0; i < 3; i++) week(state);
  assert.ok(isDetained(state) || pk.law.served > 0);
  if (isDetained(state)) assert.equal(daramcikAct(state, "kedi").ok, false);
});

test("habits outlive the week: an addiction left alone brings withdrawal at week's end", () => {
  const state = game(21);
  ok(state, "kedi");
  const pk = state.flags.daramcik;
  pk.body.dep.eroin = 60;
  pk.body.last.eroin = pk.last;
  const before = state.health.stress;
  week(state);
  assert.ok(state.health.stress > before, `${before} → ${state.health.stress}`);
});

test("the shelf renders in Turkish, English and Polish", () => {
  const state = game();
  ok(state, "buy:raki");
  const escapeText = (v) => String(v).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const tr = renderDaramcikShelf(state, { escapeText, lang: "tr" });
  assert.match(tr, /Mahalle &amp; Gece/);
  for (const lang of ["en", "pl"]) {
    const text = renderDaramcikShelf(state, { escapeText, lang }).replace(/<[^>]+>/g, " ");
    const left = ["Gülsüm", "Hatice Abla", "Pazarcı Bayram"].reduce((t, n) => t.replaceAll(n, ""), text);
    const turkish = left.match(/[^\s]*[çğıöşüİĞŞÖÇÜ][^\s]*/g) || [];
    assert.deepEqual(turkish, [], `${lang}: ${turkish.slice(0, 8).join(" ")}`);
  }
});
