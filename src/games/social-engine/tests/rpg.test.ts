import test from "node:test";
import assert from "node:assert/strict";
import type { World } from "../core/types.ts";
import { DAY, TPM, hm } from "../core/time.ts";
import { hashStr } from "../core/rng.ts";
import { createWorld, SAVE_VERSION } from "../sim/create.ts";
import { stepMany } from "../sim/engine.ts";
import { decodeSave, encodeSave } from "../sim/save.ts";
import { serviceAct, serviceView } from "../sim/services.ts";
import { crimeAct } from "../sim/crime/crime.ts";
import { consume } from "../sim/body/vice.ts";
import { talkChoose, talkStart } from "../sim/player.ts";
import { ATTRS, BAG, FREE_POINTS, PERKS, START_CAP, TRAITS, attrNeed, capacity, learnPerk, levelNeed, load, makeRpg, perkBlock, room, startAttrs, train, weightOf } from "../sim/rpg.ts";
import { BOOK, RUCKSACK } from "../sim/play/night.ts";

/** A world at mid-morning with the player standing next to somebody on the street. */
function beside(seed: number): World {
  const w = createWorld(seed, "Ece", undefined, true, { origin: "tasra", traits: ["sabirli", "okumus"] });
  stepMany(w, 4 * 60 * TPM);
  const n = w.npcs.find((q) => q.hidden === null && q.act.type !== "sleep");
  assert.ok(n, "somebody is out");
  w.player.x = n.x + 0.6;
  w.player.y = n.y;
  return w;
}

test("the creator: a background and two traits set the attributes, free points are spread, nothing slips past the rules", () => {
  // base 2, the soldier's background +2 Beden, the brawler +1 Beden −1 Karizma
  const a = startAttrs("asker", ["kavgaci", "okumus"]);
  assert.deepEqual(a, { irade: 2, beden: 4, zihin: 3, karizma: 1, sokak: 2, maske: 2 });
  const r = makeRpg("asker", ["kavgaci", "okumus"], { zihin: 2, maske: 1 });
  assert.equal(r.attr.zihin, 5);
  assert.equal(r.attr.maske, 3);
  assert.deepEqual(r.traits, ["kavgaci", "okumus"]);
  // more points than there are, an attribute above the start cap, a third trait, an unknown trait: all refused
  const greedy = makeRpg("asker", ["kavgaci", "okumus", "dilbaz", "yok"], { beden: 9, zihin: 9 });
  assert.deepEqual(greedy.traits, ["kavgaci", "okumus"]);
  assert.ok(ATTRS.every((k) => greedy.attr[k] <= START_CAP));
  assert.equal(ATTRS.reduce((s, k) => s + greedy.attr[k], 0) - ATTRS.reduce((s, k) => s + a[k], 0), FREE_POINTS);
  // "easy to hook" buys one more free point
  const hooked = makeRpg("tasra", ["yatkin", "sabirli"], { zihin: 2, karizma: 2 }),
    hookedBase = startAttrs("tasra", ["yatkin", "sabirli"]);
  assert.equal(ATTRS.reduce((s, k) => s + hooked.attr[k] - hookedBase[k], 0), FREE_POINTS + 1);
  assert.equal(TRAITS.length >= 8, true);
  assert.equal(PERKS.length, 18);
  // the choices reach the world, and what the traits do to a first impression and the purse
  const generous = createWorld(4, "Ece", undefined, true, { origin: "gurbetci", traits: ["comert", "kurnaz"] }),
    plain = createWorld(4, "Ece", undefined, true, { origin: "gurbetci", traits: ["sabirli", "okumus"] });
  assert.equal(generous.player.money, Math.round(4200 * 0.7));
  assert.equal(plain.player.money, 4200);
  assert.ok(generous.player.stats.itibar < plain.player.stats.itibar);
  assert.deepEqual(generous.player.rpg.traits, ["comert", "kurnaz"]);
  // the same choices give the same world, to the byte
  assert.equal(JSON.stringify(createWorld(9, "Ece", undefined, true, { origin: "memur", traits: ["dilbaz", "gececi"], spend: { karizma: 3 } })), JSON.stringify(createWorld(9, "Ece", undefined, true, { origin: "memur", traits: ["dilbaz", "gececi"], spend: { karizma: 3 } })));
});

test("doing trains: an attribute rises with use, the character levels, each level is a point for the tree", () => {
  const w = createWorld(3, "Ece", undefined, true, { origin: "tasra", traits: ["sabirli", "okumus"] }),
    r = w.player.rpg,
    start = r.attr.beden;
  train(w, "beden", attrNeed(start) - 1);
  assert.equal(r.attr.beden, start, "one short of the next point");
  train(w, "beden", 1);
  assert.equal(r.attr.beden, start + 1);
  assert.match(w.feed[w.feed.length - 1].text + w.toast!.text, /Beden/);
  assert.ok(r.level >= 2 && r.points >= 1, "the same experience made a level");
  const lvl = r.level;
  train(w, "zihin", levelNeed(lvl) * 3);
  assert.ok(r.level > lvl);
  assert.equal(r.points, r.level - 1);
  // a ceiling at ten
  for (let i = 0; i < 40; i++) train(w, "irade", 500);
  assert.equal(r.attr.irade, 10);
  assert.equal(r.axp.irade, 0);
});

test("the tree: a step needs the attribute, the step before it and a point; it then changes the game", () => {
  const w = createWorld(5, "Ece", undefined, true, { origin: "asker", traits: ["kavgaci", "okumus"] }),
    p = w.player;
  assert.match(perkBlock(p, "nefes")!, /Puanın yok/);
  p.rpg.points = 3;
  assert.equal(perkBlock(p, "nefes"), null, "Beden 4 reaches the first step");
  assert.match(perkBlock(p, "hamal")!, /Önce Uzun nefes/);
  assert.match(learnPerk(w, "nefes"), /Uzun nefes/);
  assert.match(perkBlock(p, "hamal")!, /Beden 5 gerekli/);
  p.rpg.attr.beden = 5;
  const before = capacity(p);
  learnPerk(w, "hamal");
  assert.equal(capacity(p), before + BAG.hamal);
  assert.equal(p.rpg.points, 1);
  assert.match(learnPerk(w, "nefes"), /Zaten/);
  assert.equal(p.rpg.points, 1);
});

test("a strong body tires less over a morning on the street, and running trains it", () => {
  const make = (beden: number, nefes: boolean) => {
    const w = createWorld(11, "Ece", undefined, true, { origin: "tasra", traits: ["sabirli", "okumus"] });
    w.player.rpg.attr.beden = beden;
    if (nefes) w.player.rpg.perks.push("nefes");
    w.player.x = 24;
    w.player.y = 17; // out in the square
    stepMany(w, 3 * 60 * TPM);
    return w.player.energy;
  };
  const weak = make(1, false),
    strong = make(8, false),
    trained = make(8, true);
  assert.ok(strong > weak + 1, `Beden 8 kept more energy (${strong.toFixed(1)} vs ${weak.toFixed(1)})`);
  assert.ok(trained > strong, "and the long breath more still");
  const w = createWorld(12, "Ece", undefined, true, { origin: "tasra", traits: ["sabirli", "okumus"] });
  w.player.x = 24;
  w.player.y = 17;
  w.player.run = true;
  for (let i = 0; i < 60 * TPM; i++) {
    w.player.mx = i % 400 < 200 ? 1 : -1;
    w.player.my = 0;
    stepMany(w, 1);
  }
  assert.ok(w.player.rpg.axp.beden > 0 || w.player.rpg.attr.beden > 2, "an hour of running taught the body something");
});

test("will: a habit takes hold more slowly in a strong will, and a day kept away from it trains the will", () => {
  const dep = (irade: number, temiz: boolean) => {
    const w = createWorld(13, "Ece", undefined, true, { origin: "tasra", traits: ["sabirli", "okumus"] });
    w.player.rpg.attr.irade = irade;
    if (temiz) w.player.rpg.perks.push("temiz");
    w.player.inv.sigara = 5;
    for (let i = 0; i < 5; i++) consume(w, "sigara");
    return w.player.body.dep.sigara;
  };
  assert.ok(dep(8, false) < dep(2, false));
  assert.ok(dep(8, true) < dep(8, false));
  // a night in bed after a day without the habit
  const w = createWorld(14, "Ece", undefined, true, { origin: "tasra", traits: ["sabirli", "okumus"] });
  w.player.body.dep.sigara = 30;
  w.player.body.last.sigara = 0;
  const before = w.player.rpg.axp.irade + w.player.rpg.attr.irade * 1000;
  w.player.sleepUntil = 1 * DAY + hm(7);
  stepMany(w, DAY * TPM);
  assert.ok(w.player.rpg.axp.irade + w.player.rpg.attr.irade * 1000 > before + 6, "kept away a whole day and woke in bed");
});

test("people: a word with someone trains charm, and charm makes them warm faster", () => {
  let tried = 0;
  for (let seed = 1; seed <= 20 && tried < 3; seed++) {
    const a = beside(seed),
      b = beside(seed);
    const n = a.npcs.find((q) => q.hidden === null && q.act.type !== "sleep")!;
    if (!talkStart(a, n.id) || !talkStart(b, n.id) || !a.convo!.opts.some((o) => o.id === "small")) continue;
    b.player.rpg.attr.karizma = 9;
    b.player.rpg.perks.push("tatlidil");
    assert.ok(talkChoose(a, "small") && talkChoose(b, "small"));
    tried++;
    assert.ok(a.player.rpg.axp.karizma > 0, "small talk trains charm");
    const relA = a.npcs.find((q) => q.id === n.id)!.rel.player ?? 0,
      relB = b.npcs.find((q) => q.id === n.id)!.rel.player ?? 0;
    assert.ok(relB > relA, `the charming one was warmed to faster (${relB} vs ${relA})`);
  }
  assert.ok(tried >= 1, "somebody stopped to talk");
});

test("the bag holds what the body can carry: buying over it is refused, dropping frees it, a rucksack adds to it", () => {
  const w = createWorld(15, "Ece", undefined, true, { origin: "gurbetci", traits: ["sabirli", "okumus"] }),
    p = w.player;
  assert.equal(capacity(p), BAG.base + p.rpg.attr.beden * BAG.perBeden);
  p.inv.levye = 2;
  assert.equal(load(p), 2 * weightOf("levye"));
  p.inv.bira = Math.floor((capacity(p) - load(p)) / weightOf("bira"));
  assert.match(room(p, "bira", 1)!, /Çantan almaz/);
  assert.match(serviceView(w, "canta").lines[0].join(" "), /Yük/);
  assert.match(serviceAct(w, "canta", "at:levye", 0), /Bıraktın/);
  assert.equal(p.inv.levye, undefined);
  assert.equal(room(p, "bira", 1), null);
  // the bookseller opens at ten, Monday to Saturday
  stepMany(w, 3.5 * 60 * TPM);
  const cap = capacity(p),
    money = p.money;
  assert.match(serviceAct(w, "sahaf", "canta", 0), /sırt çantası/);
  assert.equal(capacity(p), cap + BAG.canta);
  assert.equal(p.money, money - RUCKSACK);
  assert.match(serviceAct(w, "sahaf", "canta", 0), /zaten/);
  assert.match(serviceAct(w, "sahaf", "kitap", 0), /kitabı/);
  assert.equal(p.inv.kitap, 1);
  assert.equal(p.money, money - RUCKSACK - BOOK.price);
});

test("a book is read a sitting a day, under a roof or on a bench; it feeds the mind, and is finished in five", () => {
  const w = createWorld(16, "Ece", undefined, true, { origin: "ogrenci", traits: ["sabirli", "okumus"] }),
    p = w.player;
  p.inv.kitap = 1;
  // at home, in the morning
  const z = p.rpg.axp.zihin + p.rpg.attr.zihin * 1000;
  assert.match(serviceAct(w, "canta", "oku", 0), /okudun/);
  assert.ok(p.rpg.axp.zihin + p.rpg.attr.zihin * 1000 > z);
  assert.match(serviceAct(w, "canta", "oku", 0), /Bugün yeterince/);
  for (let d = 1; d < BOOK.sittings; d++) {
    p.rpg.readDay = -1;
    serviceAct(w, "canta", "oku", 0);
  }
  assert.equal(p.inv.kitap, undefined, "finished");
  assert.equal(p.done.kitap, 1);
});

test("a mask: what was done can be proved less, and draws less attention", () => {
  const run = (masked: boolean) => {
    const w = beside(21);
    if (masked) {
      w.player.rpg.attr.maske = 9;
      w.player.rpg.perks.push("pokeryuzu", "inkar");
    }
    crimeAct(w, "suc", "darp");
    return w.player.law;
  };
  const bare = run(false),
    masked = run(true);
  assert.equal(bare.charges.length, 1);
  assert.ok(masked.charges[0].proof < bare.charges[0].proof);
  assert.ok(masked.heat < bare.heat);
  // and the street's work is the street's teacher
  const w = beside(22),
    s = w.player.rpg.axp.sokak + w.player.rpg.attr.sokak * 1000;
  for (let i = 0; i < 6; i++) serviceAct(w, "suc", "yankesici", 0);
  assert.ok(w.player.rpg.axp.sokak + w.player.rpg.attr.sokak * 1000 > s || w.player.law.charges.length > 0);
});

test("a save carries the character whole; a life from before the update is refused in plain words", () => {
  const w = createWorld(17, "Ece", undefined, true, { origin: "memur", traits: ["dilbaz", "gececi"], spend: { zihin: 2, karizma: 1 } });
  train(w, "karizma", 300);
  w.player.rpg.points = 2;
  learnPerk(w, "tatlidil");
  w.player.rpg.canta = true;
  const back = decodeSave(encodeSave(w));
  assert.deepEqual(back.player.rpg, w.player.rpg);
  assert.equal(back.v, SAVE_VERSION);
  const old = JSON.parse(JSON.stringify(w));
  delete old.player.rpg;
  old.v = 8;
  const body = JSON.stringify(old);
  assert.throws(() => decodeSave(JSON.stringify({ game: "social-engine", v: 8, sum: hashStr(body), body })), /karakter güncellemesinden önceki bir hayata ait/);
});
