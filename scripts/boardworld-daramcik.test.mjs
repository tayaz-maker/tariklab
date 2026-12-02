import test from "node:test";
import assert from "node:assert/strict";
import { createGame, getActions, getDaramcikView, loadExpansionRuntime, resolveAction, validateState } from "../public/games/tc-sim-boardworld/engine.mjs";
import { exportGame, importGame } from "../public/games/tc-sim-boardworld/persistence.mjs";
import { chooseLanguage, translateText } from "../public/games/tc-sim-boardworld/i18n.mjs";

const runtime = await loadExpansionRuntime();
const DAY = 1440;
const own = (s) => getActions(s).filter((a) => a.category === "daramcik");
function act(s, id) {
  const result = resolveAction(s, id);
  assert.ok(result.ok, `${id} at ${s.time}: ${result.message}`);
  assert.ok(validateState(result.state), id);
  return result.state;
}
function until(s, minute) {
  while (s.time % DAY < minute || s.time % DAY >= minute + 240) {
    const all = getActions(s);
    const event = all.find((a) => !a.disabled && a.id.startsWith("event:"));
    s = act(s, event?.id || "wait:15");
  }
  return s;
}
const start = () => {
  const s = act(createGame({ expansion: true, seed: 49 }), "event:welcome:work");
  s.cash = 500000;
  return s;
};

test("untouched lives keep Gold behaviour: the neighbourhood opens only on first use", () => {
  const s = start();
  const rng = s.rng;
  const actions = own(s);
  assert.ok(actions.length > 20);
  assert.equal(s.rng, rng, "listing does not consume randomness");
  assert.equal(s.daramcik, undefined);
  const next = act(s, "wait:15");
  assert.equal(next.daramcik, undefined);
  const view = getDaramcikView(s);
  assert.equal(view.started, false);
  for (const id of ["tekel", "eczane", "pazar", "hamam", "karakol", "avukat", "ibadet", "kedi", "tramvay", "sarraf", "borsa", "suc", "kumar"])
    assert.ok(view.sections.some((x) => x.id === id), id);
});

test("a day and a night in Daramcık run on the Boardworld clock, wallet and save", () => {
  let s = start();
  s = act(s, "daramcik:buy:raki");
  assert.ok(s.daramcik);
  assert.equal(s.daramcik.inv.raki, 5);
  const fullness = s.player.hunger;
  s = act(s, "daramcik:use:raki");
  s = act(s, "daramcik:kedi");
  s = act(s, "daramcik:hamam:kese");
  s = act(s, "daramcik:din:din:sunni");
  s = act(s, "daramcik:fx:al:usd:0");
  assert.equal(s.daramcik.fin.usd, 100);
  assert.ok(s.player.hunger <= fullness);
  assert.ok(s.transactions.some((t) => t.label === "Selvili Çifte Hamamı · kese köpük"));
  // night opens the back door
  s = until(s, 21 * 60 + 15);
  assert.ok(own(s).some((a) => a.id === "daramcik:buy:tabanca" && !a.disabled));
  s = act(s, "daramcik:buy:tabanca");
  s = act(s, "daramcik:rulet:kirmizi:0");
  s = act(s, "daramcik:bj:deal:0");
  if (s.daramcik.gm.bj) s = act(s, "daramcik:bj:stand");
  assert.ok(s.daramcik.gm.count >= 2);
  const saved = exportGame(s);
  const loaded = importGame(saved).state;
  assert.deepEqual(loaded.daramcik, s.daramcik);
  // the alcohol wears off with Boardworld's own time
  s = act(s, "wait:15");
  assert.ok(s.daramcik.last === s.time);
});

test("a robbery leads to surrender, remand and a verdict; inside, only waiting is possible", () => {
  let s = start();
  s = act(s, "daramcik:buy:raki");
  s = until(s, 21 * 60 + 15);
  s = act(s, "daramcik:buy:bicak");
  s = act(s, "daramcik:suc:gasp");
  assert.ok(s.daramcik.law.heat >= 20, String(s.daramcik.law.heat));
  s = act(s, "daramcik:law:teslim");
  assert.ok(s.daramcik.held);
  const inside = getActions(s);
  assert.ok(inside.find((a) => a.id === "wait:15").disabled);
  assert.ok(inside.find((a) => a.id === "daramcik:bekle" && !a.disabled));
  let guard = 0;
  while (s.daramcik.held && guard++ < 60) s = act(s, getActions(s).find((a) => !a.disabled && a.id.startsWith("event:"))?.id || "daramcik:bekle");
  assert.ok(s.history.some((h) => /^Mahkeme/.test(h.text)), "verdict logged");
  assert.ok(s.player.hunger >= 30, "food is provided inside");
});

test("a fatal overdose ends the life through the family succession flow", () => {
  let s = start();
  s = act(s, "daramcik:buy:raki");
  s.daramcik.inv.eroin = 300;
  s.daramcik.inv.kokain = 300;
  let guard = 0;
  while (runtime.familyCanAct(s) && guard++ < 400) {
    s.player.health = 20;
    const event = getActions(s).find((a) => !a.disabled && a.id.startsWith("event:"));
    const id = event?.id || (guard % 2 ? "daramcik:use:eroin" : "daramcik:use:kokain");
    const result = resolveAction(s, id);
    if (!result.ok) break;
    s = result.state;
  }
  assert.equal(runtime.familyCanAct(s), false);
  const player = s.expansion.family.people.find((p) => p.id === s.expansion.playerId);
  assert.ok(player.died);
  assert.ok(s.expansion.events.some((e) => e.type === "family-loss" && /Aşırı doz/.test(e.detail)));
  assert.ok(validateState(s));
});

test("every neighbourhood action is translated in English and Polish, day, night and inside", async () => {
  const names = ["Gülsüm", "Hatice Abla", "Rıza Usta", "Zeki Usta", "Kaptan Sami", "İlyas", "Nurettin Bey", "Arif Usta", "Hikmet Usta", "Berber Cemil", "Fırıncı Kadir", "Pazarcı Bayram", "Zeliha Abla"];
  let day = start();
  day = act(day, "daramcik:buy:raki");
  let night = until(day, 21 * 60 + 15);
  night = act(night, "daramcik:buy:bicak");
  night = act(night, "daramcik:buy:levye");
  let inside = act(act(night, "daramcik:suc:gasp"), "daramcik:law:teslim");
  for (const lang of ["en", "pl"]) {
    await chooseLanguage(lang);
    for (const s of [start(), day, night, inside])
      for (const a of own(s))
        for (const key of ["label", "description", "reason"]) {
          const out = names.reduce((t, n) => t.replaceAll(n, ""), translateText(a[key] || ""));
          assert.ok(!/[çğıöşüİĞŞÖÇÜ]/.test(out), `${lang} ${a.id} ${key}: ${out}`);
        }
  }
  await chooseLanguage("tr");
});
