import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createNewGame } from "../public/games/tc-sim/js/state.js";
import { SAATTEN, YUZLER, bilekHtml, nabiz, nabizSozu, olcum, saatHtml, saatTuru, saatUyarisi } from "../public/games/tc-sim/ekran/saat.js";
import { bildirimler } from "../public/games/tc-sim/ekran/telefon.js";

const money = (value) => `${value} TL`;
const life = (date = "2027-01-01", health = {}) => { const s = createNewGame({ seed: 41, name: "Saat" }); s.time.date = date; Object.assign(s.health, health); return s; };
const worn = { energy: 5, stress: 100, health: 30 };

test("the watch is of its time", () => {
  for (const [date, kind] of [["1983-01-01", "kurmali"], ["1989-12-31", "kurmali"], ["1990-01-01", "dijital"], ["2014-12-31", "dijital"], ["2015-01-01", "akilli"], ["2029-01-01", "akilli"]]) assert.equal(saatTuru(life(date)), kind, date);
  // Only the smart one measures steps and oxygen or changes its face; the older ones say that the pulse is counted by hand.
  const old = saatHtml(life("1985-01-01"), { money }), smart = saatHtml(life(), { money });
  assert.ok(!old.includes("data-saat-yuz") && !old.includes("Kanda oksijen") && old.includes("Parmağın bileğinde"));
  for (const face of YUZLER.slice(1)) assert.ok(smart.includes(`data-saat-yuz="${face}"`), face);
});

test("the pulse stays human: strain raises it, rest and sport lower it", () => {
  for (let energy = 0; energy <= 100; energy += 10) for (let stress = 0; stress <= 100; stress += 10) for (let health = 0; health <= 100; health += 10) {
    const bpm = nabiz({ energy, stress, health }); assert.ok(Number.isInteger(bpm) && bpm >= 50 && bpm <= 120, `${bpm}`);
    if (stress) assert.ok(bpm >= nabiz({ energy, stress: stress - 10, health })); if (energy) assert.ok(bpm <= nabiz({ energy: energy - 10, stress, health }));
  }
  assert.ok(nabiz({ energy: 80, stress: 20, health: 85 }) < 75); assert.ok(nabiz(worn) > 100);
  assert.ok(nabiz({ energy: 80, stress: 20, health: 85 }, 6) < nabiz({ energy: 80, stress: 20, health: 85 }));
  assert.equal(new Set([55, 70, 90, 110].map(nabizSozu)).size, 4);
});

test("the readings follow the life and never touch it", () => {
  const calm = life("2027-01-01", { energy: 85, stress: 15, health: 90 }), tired = life("2027-01-01", worn), before = JSON.stringify(calm);
  const a = olcum(calm), b = olcum(tired);
  assert.ok(a.uyku > b.uyku && a.uyku <= 540 && b.uyku >= 240 && a.uyku % 10 === 0); assert.ok(a.oksijen > b.oksijen && a.oksijen <= 99 && b.oksijen >= 94);
  calm.weekly.selectedIds.push("exercise"); assert.ok(olcum(calm).adim > a.adim); calm.weekly.selectedIds.pop();
  assert.equal(olcum(calm).once, null);
  assert.ok(olcum(calm, { changes: [{ kind: "body", axis: "stress", from: 80, to: 15 }] }).once > a.bpm, "the week before is told from what it changed");
  for (const face of YUZLER) saatHtml(calm, { face, money, todo: [{ id: "rest", title: "Dinlen", detail: "Enerji +22" }] });
  bilekHtml(calm); assert.equal(JSON.stringify(calm), before);
  assert.doesNotMatch(readFileSync("public/games/tc-sim/ekran/saat.js", "utf8"), /setItem|new Audio|vibrate|Math\.random/);
});

test("the corner keeps the three numbers; a racing pulse rings on the telephone, but only a smartwatch can tell", () => {
  const s = life("2027-01-01", worn), html = bilekHtml(s);
  for (const [id, value] of [["enerji", 5], ["stres", 100], ["saglik", 30]]) assert.match(html, new RegExp(`data-olcu="${id}">${value}<`));
  assert.match(html, /^<button type="button" class="beden" data-view="saat">/); assert.match(html, /s-yuksek/);
  assert.equal(saatUyarisi(s).git, "saat"); assert.ok(bildirimler(s, { money }).some((n) => n.git === "saat"));
  assert.equal(saatUyarisi(life()), null); assert.equal(saatUyarisi(life("1999-01-01", worn)), null);
});

test("what starts from the wrist are ordinary weekly decisions", () => {
  const rules = readFileSync("public/games/tc-sim/js/time.js", "utf8");
  for (const id of SAATTEN) assert.ok(rules.includes(`id: "${id}"`), id);
  assert.match(saatHtml(life(), { money, todo: [{ id: "rest", title: "<i>Dinlen</i>", detail: "Enerji +22" }] }), /data-decision="rest"[\s\S]*&lt;i&gt;Dinlen/);
});
