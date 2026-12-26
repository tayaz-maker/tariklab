import test from "node:test";
import assert from "node:assert/strict";
import type { World } from "../core/types.ts";
import { DAY, START_MIN, TPM, hm, minuteOf } from "../core/time.ts";
import { createWorld } from "../sim/create.ts";
import { stepMany } from "../sim/engine.ts";
import { decodeSave, encodeSave } from "../sim/save.ts";
import { serviceAct, serviceView } from "../sim/services.ts";
import { fightAct, fightClose, fightMinute, fightMoves, mettle, moveChance, startFight } from "../sim/crime/fight.ts";
import { KAHVE, tavlaOdds } from "../sim/play/leisure.ts";
import { DRILL } from "../sim/street/selvili.ts";
import { remark } from "../sim/player.ts";
import { momentAct } from "../sim/work/career.ts";

const START = { origin: "asker", traits: ["kavgaci", "sabirli"] };
const fresh = (seed: number): World => createWorld(seed, "Ece", undefined, true, START);
const setClock = (w: World, day: number, tod: number): void => {
  w.tick = (day * DAY + tod - START_MIN) * TPM;
};
/** Fight it out with one move until it is over. */
function slug(w: World, move: "vur" | "savun" | "kac" | "konus" = "vur"): string {
  for (let i = 0; i < 80 && w.fight && !w.fight.done; i++) fightAct(w, fightMoves(w).includes(move) ? move : "vur");
  return w.fight!.done;
}

test("a fight is fought in rounds: blows cost breath and take health, and a strong body wins more of them", () => {
  const wins = (beden: number): number => {
    let won = 0;
    for (let seed = 1; seed <= 30; seed++) {
      const w = fresh(seed);
      w.player.rpg.attr.beden = beden;
      w.player.stats.saglik = 90;
      startFight(w, { name: "Biri", skill: 4 }, "darp", false);
      if (slug(w) === "yendi") won++;
    }
    return won;
  };
  const weak = wins(2),
    strong = wins(8);
  assert.ok(strong > weak + 5, `Beden 8 wins more fights than Beden 2 (${strong} vs ${weak} of 30)`);
  const w = fresh(3),
    p = w.player;
  startFight(w, { name: "Biri", skill: 4 }, "darp", false);
  assert.deepEqual(fightMoves(w), ["vur", "agir", "savun", "kirli", "konus", "kac"]);
  assert.deepEqual(w.fight!.log, ["Biri karşında."], "the fight opens with who stands there");
  const breath = p.energy;
  fightAct(w, "agir");
  assert.ok(p.energy < breath, "a heavy blow costs breath");
  assert.equal(w.fight!.round, 1);
  assert.ok(w.fight!.log.length >= 2);
  // the chance beside each move is the chance it is rolled against
  for (const mv of ["vur", "agir", "kirli", "konus", "kac"] as const) assert.ok((moveChance(w, mv) ?? 0) > 0 && (moveChance(w, mv) ?? 1) < 1);
  assert.equal(moveChance(w, "savun"), null);
  // and the player cannot walk away while it lasts
  const x = p.x;
  p.mx = 1;
  stepMany(w, 20);
  assert.equal(p.x, x);
});

test("starting a fight is the assault: the file opens at the first blow, whoever wins", () => {
  const w = fresh(4);
  stepMany(w, 4 * 60 * TPM);
  const n = w.npcs.find((q) => q.hidden === null && q.act.type !== "sleep")!;
  w.player.x = n.x + 0.5;
  w.player.y = n.y;
  assert.match(serviceAct(w, "suc", "darp", 0), /kavgaya tutuştun/);
  assert.equal(w.player.law.charges.filter((c) => c.k === "darp").length, 1);
  assert.equal(w.fight!.foe, n.id);
  assert.equal(w.fight!.skill, mettle(n));
  const rel = n.rel.player ?? 0;
  const how = slug(w);
  assert.ok(["yendi", "yenildi"].includes(how));
  assert.equal(w.player.law.charges.filter((c) => c.k === "darp").length, 1, "one assault, one charge");
  if (how === "yendi") assert.ok((n.rel.player ?? 0) < rel);
  fightClose(w);
  assert.equal(w.fight, null);
});

test("a fight can be talked down or run from; a weapon ends it and is its own charge", () => {
  const w = fresh(5),
    p = w.player;
  p.rpg.attr.karizma = 10;
  startFight(w, { name: "Biri", skill: 3 }, "darp", true);
  assert.equal(slug(w, "konus"), "yatisti");
  fightClose(w);
  p.rpg.attr.beden = 10;
  startFight(w, { name: "Biri", skill: 2 }, "soygun", false);
  assert.ok(fightMoves(w).includes("ver"), "a mugger can simply be paid");
  assert.equal(slug(w, "kac"), "kacti");
  fightClose(w);
  p.inv.bicak = 1;
  const charges = p.law.charges.length;
  startFight(w, { name: "Biri", skill: 3 }, "darp", true);
  assert.ok(fightMoves(w).includes("silah"));
  fightAct(w, "silah");
  assert.equal(w.fight!.done, "korkuttu");
  assert.ok(p.law.charges.length > charges, "showing a blade is on the file");
});

test("the street late at night: stopped in a back alley with money on you; pay, and live", () => {
  const w = fresh(6),
    p = w.player;
  setClock(w, 3, hm(1));
  p.x = 15;
  p.y = 6; // Keten Sokak
  p.money = 900;
  p.sleepUntil = 0;
  for (let i = 0; i < 4000 && !w.fight; i++) fightMinute(w, minuteOf(w));
  assert.ok(w.fight, "sooner or later somebody steps out of the dark");
  assert.equal(w.fight!.why, "soygun");
  assert.equal(w.fight!.armed, 2);
  fightAct(w, "ver");
  assert.equal(w.fight!.done, "verdi");
  assert.equal(p.money, 900 - w.fight!.took);
  assert.ok(w.fight!.took >= 300);
  fightClose(w);
  // not twice in three nights, and never to somebody whose name the street knows
  for (let i = 0; i < 4000; i++) fightMinute(w, minuteOf(w));
  assert.equal(w.fight, null);
  const known = fresh(7);
  setClock(known, 3, hm(1));
  Object.assign(known.player, { x: 15, y: 6, money: 900 });
  known.player.law.racon = 50;
  for (let i = 0; i < 4000; i++) fightMinute(known, minuteOf(known));
  assert.equal(known.fight, null);
  // by day, or out on the square, nobody is stopped
  const day = fresh(8);
  setClock(day, 3, hm(14));
  Object.assign(day.player, { x: 15, y: 6, money: 900 });
  for (let i = 0; i < 4000; i++) fightMinute(day, minuteOf(day));
  assert.equal(day.fight, null);
});

test("a blade can end the life: the world stops, and the save says so", () => {
  let died: World | null = null;
  for (let seed = 1; seed <= 60 && !died; seed++) {
    const w = fresh(seed);
    w.player.rpg.attr.beden = 1;
    w.player.stats.saglik = 14;
    startFight(w, { name: "Kapüşonlu biri", skill: 6, armed: 2 }, "soygun", false);
    slug(w);
    // not in the line of a fight: there is a telephone first, and whoever does not reach for it (sim/body/fate.ts)
    assert.equal(w.over, null);
    fightClose(w);
    if (w.player.career.at?.id === "bicak") momentAct(w, "2");
    if (w.over) died = w;
  }
  assert.ok(died, "against a knife, badly hurt and unable to fight, somebody dies");
  assert.match(died.over!, /bıçaklanarak hayatını kaybetti/);
  const tick = died.tick;
  stepMany(died, 100);
  assert.equal(died.tick, tick, "a life that has ended does not go on");
  assert.match(decodeSave(encodeSave(died)).over!, /bıçaklanarak/);
  // an unarmed beating puts the player in hospital instead
  const w = fresh(9);
  w.player.rpg.attr.beden = 1;
  w.player.stats.saglik = 20;
  startFight(w, { name: "Biri", skill: 8 }, "darp", false);
  assert.equal(slug(w, "savun") === "yenildi" || w.fight!.done === "yendi", true);
  if (w.fight!.done === "yenildi") {
    assert.equal(w.over, null);
    fightClose(w);
    assert.equal(w.player.held, "hastane");
    // a day on the ward, then the ferry back: the player steps into the square, not where they fell
    w.player.x = 60;
    w.player.y = 11;
    stepMany(w, 25 * 60 * TPM);
    assert.equal(w.player.held, null);
    assert.deepEqual([w.player.x, w.player.y], [24.5, 19.6]);
    assert.match(w.toast!.text, /vapurla döndün/);
    // and can walk away from there (the ward once let people out inside the monument)
    w.convo = null;
    w.player.mx = 1;
    stepMany(w, 20);
    assert.ok(w.player.x > 25, `${w.player.x}`);
  }
});

test("Cemo's reckoning is a real fight, and the fight writes the story's ending", () => {
  const w = fresh(10),
    p = w.player;
  p.story.cemo = { at: "cemo2", wait: 0, end: "", f: { enemy: 1 } };
  p.rpg.attr.beden = 10;
  p.stats.saglik = 100;
  startFight(w, { id: "cemo", name: "Cemo ve iki adamı", skill: 6, armed: 1, hp: 96 }, "cemo", false);
  const how = slug(w);
  assert.ok(["yendi", "yenildi"].includes(how));
  assert.equal(p.story.cemo.at, "");
  assert.equal(p.story.cemo.end, how === "yendi" ? "yendi" : "dovdu");
});

test("the kıraathane: tea and what is being said, backgammon on the mind's odds, a table of okey", () => {
  const w = fresh(11),
    p = w.player;
  setClock(w, 2, hm(3));
  assert.equal(serviceView(w, "kahve").closed, "Kapalı");
  setClock(w, 2, hm(15));
  p.money = 200;
  assert.match(serviceAct(w, "kahve", "cay", 0), /Çayını içtin\. .+/);
  assert.equal(p.money, 200 - KAHVE.tea);
  assert.ok(tavlaOdds(9) > tavlaOdds(2));
  let delta = 0;
  for (let i = 0; i < KAHVE.games; i++) {
    const before = p.money;
    assert.match(serviceAct(w, "kahve", "tavla:10", 0), /senin|gitti/);
    delta += Math.abs(p.money - before);
  }
  assert.equal(delta, 30);
  assert.match(serviceAct(w, "kahve", "tavla:10", 0), /Bugünlük yeter/);
  assert.match(serviceAct(w, "kahve", "okey", 0), /dört el/);
  assert.equal(p.held, "okey");
  stepMany(w, (KAHVE.okeyMinutes + 1) * TPM);
  assert.equal(p.held, null);
  assert.match(serviceAct(w, "kahve", "okey", 0), /Bugün oynadın/);
});

test("training on the empty pitch by day builds the body, once a day", () => {
  const w = fresh(12),
    p = w.player;
  setClock(w, 2, hm(20));
  assert.match(serviceAct(w, "halisaha", "idman", 0), /gündüz/);
  setClock(w, 2, hm(10));
  p.energy = 90;
  const body = p.rpg.axp.beden + p.rpg.attr.beden * 1000;
  assert.match(serviceAct(w, "halisaha", "idman", 0), /kum torbasına/);
  assert.equal(p.energy, 90 - DRILL.energy);
  assert.ok(p.rpg.axp.beden + p.rpg.attr.beden * 1000 > body);
  assert.equal(p.held, "idman");
  stepMany(w, (DRILL.minutes + 1) * TPM);
  assert.match(serviceAct(w, "halisaha", "idman", 0), /Bugün idmanını yaptın/);
});

test("the neighbourhood remembers how the stories went", () => {
  const w = fresh(13),
    p = w.player,
    riza = w.npcs.find((n) => n.id === "riza")!;
  p.story.nuri = { at: "", wait: 0, end: "kurtuldu", f: {} };
  const said = new Set<string>();
  for (let i = 0; i < 40; i++) {
    const s = remark(w, riza, minuteOf(w));
    if (s) said.add(s);
  }
  assert.ok([...said].some((s) => /Nuri amca|Bakkal/.test(s)), [...said].join(" | "));
});

test("in the first week the ambulance always comes in time; after it, not always", () => {
  /** Stopped in a back street on this day, with no strength to fight and no sense to hand it over. */
  const stopped = (seed: number, day: number): World => {
    const w = fresh(seed);
    setClock(w, day, hm(1));
    Object.assign(w.player, { x: 15, y: 6, money: 900, sleepUntil: 0 });
    for (let i = 0; i < 4000 && !w.fight; i++) fightMinute(w, minuteOf(w));
    w.player.rpg.attr.beden = 1;
    w.player.stats.saglik = 9;
    slug(w);
    return w;
  };
  let ends = 0;
  for (let seed = 1; seed <= 40; seed++) {
    const w = stopped(seed, 3);
    assert.equal(w.over, null);
    if (w.fight?.done === "yenildi") assert.equal(w.fight.hospital, true);
    assert.equal(w.fight?.can, undefined);
    const later = stopped(seed, 9);
    fightClose(later);
    if (later.player.career.at?.id === "bicak") {
      momentAct(later, "0");
      if (later.over) ends++;
      else assert.equal(later.player.held, "hastane");
    }
  }
  assert.ok(ends > 0, "a week later the same street is as dangerous as it looks");
});
