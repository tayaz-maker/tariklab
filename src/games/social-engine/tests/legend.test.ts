import test from "node:test";
import assert from "node:assert/strict";
import type { World } from "../core/types.ts";
import { DAY, START_MIN, TPM } from "../core/time.ts";
import { createWorld } from "../sim/create.ts";
import { encodeSave } from "../sim/save.ts";
import { ENDINGS } from "../sim/people/story.ts";
import { SAID, legendOf, type Legend } from "../sim/time/legend.ts";
import { legible, lineWidth, wrap, writable } from "../render/font.ts";
import { TURFS } from "../world/crime/turf.ts";
import { live } from "./lives.ts";

/** The card's own measure: a saying has this many of the game's pixels to a row, and two rows at the most. */
const ROW = 190;
const START = { origin: "ogrenci", age: 24, traits: [] as string[], spend: {} };
const at = (day: number, change: (w: World) => void = () => undefined): World => {
  const w = createWorld(5, "Deniz", undefined, true, START);
  w.tick = (day * DAY + 600 - START_MIN) * TPM;
  change(w);
  return w;
};
const fits = (L: Legend): void => {
  assert.ok(L.lines.length >= 1 && L.lines.length <= 4, `${L.lines.length} sayings`);
  assert.equal(new Set(L.lines).size, L.lines.length, "nothing is told twice");
  for (const t of [L.title, ...L.lines, ...L.facts.flatMap((f) => [f.value, f.label])]) {
    assert.ok(writable(t), `every sign of “${t}” has a letter on the card`);
    assert.ok(wrap(t, ROW).length <= 2 && wrap(t, ROW).every((r) => lineWidth(r) <= ROW), `“${t}” takes ${wrap(t, ROW).length} rows`);
  }
  assert.ok(lineWidth(L.title) <= 160, `“${L.title}” leaves room for the days`);
  assert.equal(L.facts.length, 4);
  assert.ok(L.mates.length <= 6 && new Set(L.mates).size === L.mates.length);
};

test("every way a story can end has something said of it afterwards, short enough for the card", () => {
  for (const [who, ends] of Object.entries(ENDINGS))
    for (const end of Object.keys(ends)) {
      const said = SAID[who]?.[end];
      assert.ok(said, `${who}: ${end}`);
      assert.ok(writable(said) && wrap(said, ROW).length <= 2, said);
      assert.ok(!/\b(sen|senin|sana|seni)\b/i.test(said), `“${said}” is told of the player, not to them`);
    }
  for (const [who, ends] of Object.entries(SAID)) for (const end of Object.keys(ends)) assert.ok(ENDINGS[who]?.[end], `${who}: ${end} is a way it can end`);
});

test("the first morning, a week alone, a life with everything in it: each has a card, and looking at it changes nothing", () => {
  const lives: [string, World, RegExp][] = [
    ["the first morning", at(0), /Yeni komşu/],
    ["a week with nobody", at(8), /Daramcıklı/],
    ["a quarter held", at(60, (w) => void (w.turf.rihtim = { who: "sen", grip: 60 })), /Rıhtım'ın reisi/],
    ["all four", at(60, (w) => TURFS.forEach((t) => (w.turf[t.id] = { who: "sen", grip: 60 }))), /Daramcık'ın sahibi/],
    ["months inside", at(160, (w) => Object.assign(w.player.law, { served: 88.4, arrests: 4, sabika: 3 })), /Ranzanın eski sakini/],
    ["a dealer", at(90, (w) => void (w.player.elden.n = 41)), /Antikacı/],
    ["a fortune", at(170, (w) => void (w.player.fin.bank = 12345678)), /Cüzdanı kalın/],
    ["the tables", at(90, (w) => void (w.player.done.gambleNet = -5200)), /Masaların sevgilisi/],
    ["put out on the street", at(120, (w) => Object.assign(w.player.done, { evicted: 1 })), /Kirası geciken/],
  ];
  for (const [name, w, title] of lives) {
    const before = encodeSave(w),
      L = legendOf(w);
    assert.match(L.title, title, name);
    fits(L);
    assert.deepEqual(legendOf(w), L, "the same life has the same card");
    assert.equal(encodeSave(w), before, "and is none the different for it");
  }
});

test("the busiest life there could be still fits on it, in the order a life goes in", () => {
  const w = at(400, (w) => {
    const p = w.player;
    Object.assign(p.done, { errand: 1234, gig: 987, fishSold: 5000, marketWork: 40, rent: 13, wish: 9, guest: 30, gambleNet: 45000, cooked: 200, raidWon: 7 });
    Object.assign(p.stats, { itibar: 99, taninirlik: 99 });
    Object.assign(p.law, { served: 45, arrests: 3, sabika: 2, racon: 80 });
    p.elden.n = 212;
    p.pets = 999;
    p.fin.bank = 98765432;
    p.home = { kind: "mulk", tier: 3, rent: 0, prop: null };
    for (const [who, ends] of Object.entries(ENDINGS)) p.story[who] = { at: "", wait: 0, end: Object.keys(ends)[0], f: {} };
    for (const n of w.npcs) {
      n.rel.player = 90;
      p.met[n.id] = { n: 9, day: 1, facts: 1, small: 1, news: 1 };
    }
  });
  const L = legendOf(w);
  fits(L);
  assert.equal(L.mates.length, 6);
  assert.equal(L.lines.length, 4);
  // an ended life says so, last of all, and says nothing of how
  w.over = "5 Haziran 2017 gecesi bir kavgada bıçaklanarak hayatını kaybetti.";
  const end = legendOf(w);
  assert.ok(end.over && /ışığı/.test(end.lines.at(-1)!));
  assert.ok(!end.lines.some((t) => /bıçak|doz/i.test(t)));
  // somebody who lost them all has nobody beside them
  for (const n of w.npcs) n.rel.player = -80;
  assert.deepEqual(legendOf(w).mates, []);
});

test("a life the bot has really lived makes a card as well", () => {
  const { l } = live("karisik", 3, 24);
  fits(legendOf(l.w));
});

test("a name is written with the letters there are; what has none is left out", () => {
  assert.equal(legible("Çağrı Şükrü Ünsal"), "Çağrı Şükrü Ünsal");
  assert.equal(legible("😀 Ali 🚀 Veli"), "Ali Veli");
  assert.equal(legible("日本"), "");
  assert.ok(writable("PİJAMALI hasta yağız şoföre çabucak güvendi: ₺1.234,50 – “ok”…"));
  assert.ok(lineWidth("iiii") < lineWidth("mmmm"));
  assert.deepEqual(wrap("bir iki üç", 1), ["bir", "iki", "üç"]);
});
