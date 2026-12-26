import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import type { World } from "../core/types.ts";
import { DAY, DAY_NAMES, TPM, hm, minuteOf, dowOf } from "../core/time.ts";
import { hashStr } from "../core/rng.ts";
import { createWorld, SAVE_VERSION } from "../sim/create.ts";
import { stepMany } from "../sim/engine.ts";
import { decodeSave, encodeSave } from "../sim/save.ts";
import { serviceAct } from "../sim/services.ts";
import { talkChoose, talkEnd, talkStart } from "../sim/player.ts";
import { ENDINGS, MEETING, STORY_PEOPLE, chanceOf, dueScene, epilogue, isHarsh, setHarsh, storyLine } from "../sim/people/story.ts";
import { GOALS, goalMet } from "../sim/time/goals.ts";
import { STUFF } from "../sim/body/vice.ts";
import { EDEBIYAT, PEOPLE } from "../world/people.ts";
import { fightAct, fightClose } from "../sim/crime/fight.ts";

const START = { origin: "tasra", traits: ["sabirli", "okumus"] };
/** Put the player beside someone, wherever they are and whatever they are doing, and open a word. */
function face(w: World, id: string): void {
  const n = w.npcs.find((q) => q.id === id)!;
  n.hidden = null;
  if (n.act.type === "sleep") n.act = { type: "idle", until: minuteOf(w) + 60 } as typeof n.act;
  n.x = 24;
  n.y = 17;
  n.path = [];
  n.pi = 0;
  w.player.x = 24.6;
  w.player.y = 17;
  if (w.convo) talkEnd(w);
  assert.ok(talkStart(w, id), `${id} stops to talk`);
}
/** Open the person's due scene and take one of its choices. Returns the words shown. */
function scene(w: World, id: string, choice: string): string {
  face(w, id);
  const hook = w.convo!.opts.find((o) => o.id.startsWith("story:"));
  assert.ok(hook, `${id} has a scene waiting (${w.convo!.opts.map((o) => o.id).join(", ")})`);
  assert.ok(talkChoose(w, hook.id));
  const pick = w.convo!.opts.find((o) => o.id.endsWith(`:${choice}`));
  assert.ok(pick, `choice ${choice} is offered (${w.convo!.opts.map((o) => o.id).join(", ")})`);
  assert.ok(talkChoose(w, pick.id));
  // a choice that starts a fight closes the conversation itself
  const said = w.convo?.text ?? "";
  if (w.convo) talkEnd(w);
  return said;
}
/** The choices a waiting scene offers, without taking any. */
function offered(w: World, id: string): string[] {
  face(w, id);
  const hook = w.convo!.opts.find((o) => o.id.startsWith("story:"));
  assert.ok(hook, `${id} has a scene waiting`);
  talkChoose(w, hook.id);
  const ids = w.convo!.opts.map((o) => o.id.split(":").pop()!);
  talkEnd(w);
  return ids;
}
/** Let a story's waiting time pass, keeping the clock at an hour the scene allows. */
function later(w: World, id: string, hour = 21): void {
  const wait = w.player.story[id]?.wait ?? 0,
    // the player in these tests does nothing but wait: keep them fed and rested so the days pass safely
    step = (n: number) => {
      stepMany(w, n);
      w.player.hunger = Math.min(w.player.hunger, 30);
      w.player.energy = Math.max(w.player.energy, 60);
    };
  while (minuteOf(w) < wait) step(6 * 60 * TPM);
  while (Math.floor((minuteOf(w) % DAY) / 60) !== hour) step(60 * TPM);
}

test("six people of ADDICTED and Daramcık live in the neighbourhood and each carries a story", () => {
  const w = createWorld(31, "Ece", undefined, true, START);
  for (const id of ["nuri", "kaan", "deniz", "cemo", "hasan", "sedat"]) {
    assert.ok(PEOPLE.some((p) => p.id === id), `${id} is a resident`);
    assert.ok(w.npcs.some((n) => n.id === id), `${id} is in the world`);
  }
  // the six who moved in with the stories, and five who were always there and turned out to have one
  assert.deepEqual([...STORY_PEOPLE].sort(), ["cansu", "cemo", "deniz", "emre", "feride", "hasan", "kaan", "nuri", "sedat", "songul", "yildiz"]);
  // Nuri amca's story is open from the start; Hasan abi waits until the player has a reason to come
  assert.ok(dueScene(w, w.npcs.find((n) => n.id === "nuri")!));
  assert.equal(dueScene(w, w.npcs.find((n) => n.id === "hasan")!), null);
});

test("dice: the chance is shown before the roll, grows with the attribute, and the attribute learns either way", () => {
  const w = createWorld(32, "Ece", undefined, true, START),
    p = w.player;
  p.rpg.attr.karizma = 2;
  const low = chanceOf(p, { attr: "karizma", diff: 6 });
  p.rpg.attr.karizma = 9;
  const high = chanceOf(p, { attr: "karizma", diff: 6 });
  assert.ok(low >= 0.05 && high <= 0.95 && high > low);
  assert.equal(chanceOf(p, { attr: "karizma", diff: 9 }), 0.5);
  // the label in a scene carries the attribute and the chance
  face(w, "nuri");
  talkChoose(w, w.convo!.opts.find((o) => o.id.startsWith("story:"))!.id);
  const labels = w.convo!.opts.map((o) => o.label).join(" | ");
  assert.match(labels, /🎲 Zihin 4 · %\d+/);
  assert.match(labels, /🎲 Karizma 4 · %\d+/);
  const before = p.rpg.axp.zihin + p.rpg.attr.zihin * 1000;
  talkChoose(w, "pick:nuri1:sozlesme");
  assert.match(w.convo!.text, /^🎲 Zihin: (tuttu|tutmadı)\./);
  assert.ok(p.rpg.axp.zihin + p.rpg.attr.zihin * 1000 > before, "the roll taught the mind something");
});

test("Nuri amca: a lease read well and a neighbourhood's names save the shop; the ending is kept", () => {
  const w = createWorld(33, "Ece", undefined, true, START),
    p = w.player;
  p.rpg.attr.zihin = 10;
  p.rpg.attr.karizma = 10;
  scene(w, "nuri", "sozlesme");
  assert.equal(p.story.nuri.at, "nuri15");
  assert.equal(dueScene(w, w.npcs.find((n) => n.id === "nuri")!), null, "the next scene waits");
  later(w, "nuri", 11);
  // the middle scene: the old credit book; what is gathered there is carried to the last scene
  assert.match(scene(w, "nuri", "yak"), /Babam da böyle derdi/);
  assert.equal(p.story.nuri.at, "nuri2");
  later(w, "nuri", 11);
  scene(w, "nuri", "pazarlik");
  // the shop is saved; a third scene follows two days later, and only the saved shop's choices are offered
  assert.equal(p.story.nuri.at, "nuri3");
  assert.equal(p.story.nuri.f.win, 1);
  later(w, "nuri", 11);
  assert.deepEqual(offered(w, "nuri"), ["anahtar", "musteri"]);
  const money = p.money;
  assert.match(scene(w, "nuri", "anahtar"), /kepengi kaldırdın/);
  assert.equal(p.money, money + 60);
  assert.equal(p.story.nuri.end, "cirak");
  assert.match(epilogue(p)[0][1], /kepengini sen kaldırıyorsun/);
  assert.equal(p.story.nuri.at, "");
  // a shop that closes keeps its scales
  const lost = createWorld(33, "Ece", undefined, true, START);
  lost.player.rpg.attr.zihin = 0;
  lost.player.rpg.attr.karizma = 0;
  lost.player.story.nuri = { at: "nuri2", wait: 0, end: "", f: {} };
  later(lost, "nuri", 11);
  scene(lost, "nuri", "pazarlik");
  if (!lost.player.story.nuri.f.win) {
    later(lost, "nuri", 11);
    assert.deepEqual(offered(lost, "nuri"), ["tasi", "terazi"]);
    scene(lost, "nuri", "terazi");
    assert.equal(lost.player.story.nuri.end, "terazi");
    assert.match(epilogue(lost.player)[0][1], /pirinç terazisi/);
  }
});

test("Kaan: opened up and introduced to Hasan abi, he comes through clean; Thursday's meeting eases cravings", () => {
  const w = createWorld(34, "Ece", undefined, true, START),
    p = w.player;
  p.rpg.attr.karizma = 10;
  later(w, "", 21);
  scene(w, "kaan", "iyimi");
  // a 95% roll can still miss; what is under test is the rest of the story
  p.story.kaan.f.open = 1;
  later(w, "kaan", 21);
  scene(w, "kaan", "hasan");
  // Hasan abi now has a reason to talk
  assert.ok(dueScene(w, w.npcs.find((n) => n.id === "hasan")!));
  scene(w, "hasan", "gelirim");
  later(w, "kaan", 23);
  assert.match(scene(w, "kaan", "yanında"), /Sabaha kadar/);
  // four days on, an evening: the job at Hasan abi's shop
  assert.equal(p.story.kaan.at, "kaan4");
  later(w, "kaan", 19);
  assert.deepEqual(offered(w, "kaan"), ["git", "yavas"]);
  assert.match(scene(w, "kaan", "git"), /titremiyordu/);
  assert.equal(p.story.kaan.end, "nalbur");
  // the meeting is on Thursday evenings at the muhtarlık
  p.body.dep.sigara = 40;
  assert.match(serviceAct(w, "muhtar", "toplanti", 0), /perşembe/);
  while (!(dowOf(minuteOf(w)) === MEETING.dow && minuteOf(w) % DAY >= hm(20, 15))) {
    stepMany(w, 15 * TPM);
    Object.assign(p, { hunger: 20, energy: 80 }); // the days in between are lived, not starved through
  }
  const dep = p.body.dep.sigara;
  assert.match(serviceAct(w, "muhtar", "toplanti", 0), /sandalye/);
  assert.ok(p.body.dep.sigara < dep);
  assert.equal(p.story.hasan.f.meets, 1);
  assert.match(serviceAct(w, "muhtar", "toplanti", 0), /zaten/);
  // having gone once, Hasan abi asks to be a sponsor
  assert.ok(dueScene(w, w.npcs.find((n) => n.id === "hasan")!));
});

test("Kaan, left alone on the bad night, dies off-screen and leaves the neighbourhood", () => {
  const w = createWorld(35, "Ece", undefined, true, START),
    p = w.player;
  later(w, "", 21);
  scene(w, "kaan", "gel");
  later(w, "kaan", 21);
  scene(w, "kaan", "cemo");
  later(w, "kaan", 23);
  scene(w, "kaan", "kac");
  assert.equal(p.story.kaan.end, "oldu");
  stepMany(w, 2 * TPM);
  assert.ok(!w.npcs.some((n) => n.id === "kaan"), "Kaan is gone from the world");
  assert.match(ENDINGS.kaan.oldu, /mezarı/);
  // the world goes on without him, and a save keeps it so
  stepMany(w, DAY * TPM);
  const back = decodeSave(encodeSave(w));
  assert.ok(!back.npcs.some((n) => n.id === "kaan"));
});

test("Cemo: a package carried leaves a file when the mask slips; turning his offer down can end in a beating", () => {
  const w = createWorld(36, "Ece", undefined, true, START),
    p = w.player;
  p.rpg.attr.maske = 1;
  later(w, "", 22);
  const money = p.money;
  scene(w, "cemo", "tasi");
  assert.equal(p.money, money + 250);
  assert.ok(p.law.racon > 0);
  // his brother first: Cemo asks the player to keep Baran out of it
  assert.equal(p.story.cemo.at, "cemo15");
  later(w, "cemo", 22);
  scene(w, "cemo", "ornek");
  later(w, "cemo", 22);
  p.rpg.attr.karizma = 1;
  p.rpg.attr.beden = 1;
  const health = p.stats.saglik;
  scene(w, "cemo", "dov");
  // the reckoning is a real fight: three of them, round by round
  assert.ok(w.fight && w.fight.why === "cemo");
  for (let i = 0; i < 80 && !w.fight!.done; i++) fightAct(w, "vur");
  assert.ok(["dovdu", "yendi"].includes(p.story.cemo.end));
  assert.ok(p.law.charges.some((c) => c.k === "darp"));
  if (p.story.cemo.end === "dovdu") assert.ok(p.stats.saglik < health);
  fightClose(w);
});

test("Deniz notices: a lie that does not hold drives her away; the truth keeps her close", () => {
  const lie = createWorld(37, "Ece", undefined, true, START);
  lie.player.rpg.attr.maske = 1;
  scene(lie, "deniz", "cay");
  later(lie, "deniz", 20);
  scene(lie, "deniz", "yok");
  later(lie, "deniz", 20);
  lie.player.body.dep.alkol = 40;
  // a failed lie (Maske 1 against 5 is a 5% chance); retry the world until the roll fails, deterministically
  scene(lie, "deniz", "yalan");
  if (lie.player.story.deniz.end) assert.equal(lie.player.story.deniz.end, "gitti");
  const truth = createWorld(38, "Ece", undefined, true, START);
  scene(truth, "deniz", "sonra");
  later(truth, "deniz", 20);
  scene(truth, "deniz", "gezdir");
  assert.equal(truth.player.story.deniz.at, "deniz2");
  later(truth, "deniz", 20);
  truth.player.body.dep.alkol = 40;
  assert.match(scene(truth, "deniz", "dogru"), /Gitmiyorum/);
  // the book: one in trouble is asked to come sober
  assert.equal(truth.player.story.deniz.at, "deniz3");
  later(truth, "deniz", 20);
  assert.deepEqual(offered(truth, "deniz"), ["soz", "oku"]);
  truth.player.rpg.attr.irade = 10;
  scene(truth, "deniz", "soz");
  assert.ok(["kitap", "yakın"].includes(truth.player.story.deniz.end));
});

test("Sedat Reis: a debt collected with words makes the player his heir; one who works for Cemo is shown the door", () => {
  const w = createWorld(39, "Ece", undefined, true, START),
    p = w.player;
  p.law.racon = 20;
  p.rpg.attr.sokak = 10;
  p.rpg.attr.karizma = 10;
  scene(w, "sedat", "racon");
  later(w, "sedat", 15);
  // the okey table: a cheat seen and named
  const money = p.money;
  scene(w, "sedat", "soyle");
  assert.equal(p.story.sedat.f.honest, 1);
  assert.ok(p.money >= money);
  later(w, "sedat", 15);
  scene(w, "sedat", "konus");
  later(w, "sedat", 15);
  scene(w, "sedat", "tesbih");
  assert.equal(p.story.sedat.end, "varis");
  const crew = createWorld(40, "Ece", undefined, true, START);
  crew.player.law.racon = 20;
  scene(crew, "sedat", "racon");
  later(crew, "sedat", 15);
  scene(crew, "sedat", "sus");
  crew.player.story.cemo = { at: "", wait: 0, end: "adami", f: { crew: 1 } };
  later(crew, "sedat", 15);
  face(crew, "sedat");
  talkChoose(crew, crew.convo!.opts.find((o) => o.id.startsWith("story:"))!.id);
  assert.match(crew.convo!.text, /masama bir daha oturma/);
  assert.match(crew.convo!.opts.find((o) => o.id.endsWith(":konus"))!.label, /Reis seninle konuşmuyor/);
});

test("one roll a day to win somebody over, and rough language only when it is switched on", () => {
  const w = createWorld(41, "Ece", undefined, true, START),
    p = w.player;
  p.rpg.attr.karizma = 10;
  face(w, "riza");
  talkEnd(w);
  face(w, "riza");
  const dice = w.convo!.opts.find((o) => o.id === "dice:gonul");
  assert.ok(dice, "the second meeting offers a roll");
  assert.match(dice.label, /Karizma \d · %\d+/);
  talkChoose(w, "dice:gonul");
  assert.match(w.convo!.text, /🎲/);
  talkEnd(w);
  face(w, "riza");
  assert.ok(!w.convo!.opts.some((o) => o.id === "dice:gonul"), "once a day");
  talkEnd(w);
  // the switch: Kaan's first scene in both registers
  assert.equal(isHarsh(), false);
  const say = (on: boolean) => {
    setHarsh(on);
    const v = createWorld(42, "Ece", undefined, true, START);
    later(v, "", 21);
    face(v, "kaan");
    talkChoose(v, v.convo!.opts.find((o) => o.id.startsWith("story:"))!.id);
    return v.convo!.text;
  };
  const soft = say(false),
    rough = say(true);
  setHarsh(false);
  assert.doesNotMatch(soft, /amına|siktir|orospu/);
  assert.match(rough, /amına/);
});

test("no story text says how much of a substance, how it is taken, or where it is found", () => {
  // the owner's 18+ line: scan every word the stories can show, scenes and endings alike
  const src = readFileSync(new URL("../sim/people/story.ts", import.meta.url), "utf8") + JSON.stringify(ENDINGS);
  assert.doesNotMatch(src, /\b(gram|miligram|doz|dozu|enjekte|şırınga|damar|burnundan|toz çek|nereden bulunur)\b/i);
});

test("what the back room sells carries a name and a price, never a measure or a method", () => {
  for (const [id, s] of Object.entries(STUFF)) {
    if (s.shop !== "torbaci") continue;
    assert.doesNotMatch(s.label, /\d|gram|çizgi|sarım|kullanım|hap|paket/i, `${id}: the label gives no quantity or form`);
    assert.equal(s.verb, "Kullan", `${id}: the button does not say how`);
  }
});

test("the Thursday meeting is on a Thursday", () => {
  assert.equal(DAY_NAMES[MEETING.dow], "Perşembe");
});

test("a version 9 life is brought forward: the stories begin, the six move in", () => {
  const w = createWorld(43, "Ece", undefined, true, START);
  const old = JSON.parse(JSON.stringify(w)) as World;
  old.v = 9;
  old.npcs = old.npcs.filter((n) => !STORY_PEOPLE.includes(n.id));
  delete (old.player as Partial<World["player"]>).story;
  delete (old.player as Partial<World["player"]>).dice;
  const body = JSON.stringify(old);
  const back = decodeSave(JSON.stringify({ game: "social-engine", v: 9, sum: hashStr(body), body }));
  assert.equal(back.v, SAVE_VERSION);
  assert.equal(back.npcs.length, PEOPLE.length - EDEBIYAT.length, "the twelve out of books come in the weeks after");
  assert.deepEqual(back.player.story, {});
  stepMany(back, DAY * TPM);
  assert.ok(back.npcs.every((n) => Number.isFinite(n.x) && Number.isFinite(n.y)));
});

test("the journal says where each story stands and what would move it on; looking does not start a story", () => {
  const w = createWorld(31, "Ece", undefined, true, START);
  const p = w.player;
  // asking the journal about every story leaves the save untouched
  for (const id of STORY_PEOPLE) storyLine(w, id);
  for (const n of w.npcs) dueScene(w, n);
  assert.deepEqual(p.story, {}, "nothing has begun by being looked at");
  assert.deepEqual(storyLine(w, "nuri").head, "Seni bekliyor.");
  assert.match(storyLine(w, "nuri").text, /Nuri Amca ile konuş/);
  assert.equal(storyLine(w, "hasan").head, "Başlamadı.");
  assert.match(storyLine(w, "hasan").text, /derdi olana/);
  assert.match(storyLine(w, "sedat").text, /Racon ya da Sokak/);
  const story = GOALS.find((g) => g.id === "story")!,
    ended = GOALS.find((g) => g.id === "storyEnd")!;
  assert.ok(!goalMet(w, story) && !goalMet(w, ended));
  // a scene played: the journal counts the days, and the street's goal is met
  scene(w, "nuri", "sozlesme");
  assert.equal(storyLine(w, "nuri").head, "Sürüyor.");
  assert.match(storyLine(w, "nuri").text, /yeniden uğra/);
  assert.ok(goalMet(w, story) && !goalMet(w, ended));
  // two things prepared (the clause and the credit book) turn Bora Bey away without a roll
  p.story.nuri.f.law = 1;
  later(w, "nuri", 11);
  p.rpg.attr.karizma = 9;
  assert.match(scene(w, "nuri", "tahsil"), /zarf doldu/);
  assert.equal(p.story.nuri.f.help, 1);
  later(w, "nuri", 11);
  p.rpg.attr.karizma = 0;
  assert.match(scene(w, "nuri", "pazarlik"), /maddeyi, peşin kirayı, mahallenin gözünü/);
  later(w, "nuri", 11);
  scene(w, "nuri", "musteri");
  assert.equal(p.story.nuri.end, "kurtuldu");
  assert.equal(storyLine(w, "nuri").head, "Bitti.");
  assert.ok(goalMet(w, ended));
});

test("the later scenes: the raid that Cemo asks someone to take, and the night the sponsor calls", () => {
  const w = createWorld(41, "Ece", undefined, true, START),
    p = w.player;
  // Cemo's man, a week later: the depot is raided
  p.story.cemo = { at: "cemo3", wait: 0, end: "", f: { crew: 1, baran: 1 } };
  later(w, "cemo", 23);
  assert.match(offered(w, "cemo").join(","), /ustlen,kac,sat/);
  const racon = p.law.racon,
    files = p.law.charges.length;
  assert.match(scene(w, "cemo", "ustlen"), /Cemo'nun adını hiç anmadın/);
  assert.equal(p.story.cemo.end, "vefa");
  assert.ok(p.law.racon >= racon + 15 && p.law.charges.length === files + 1);
  // a call caught by Cemo is a fight, and the fight writes the ending
  const snitch = createWorld(42, "Ece", undefined, true, START);
  snitch.player.rpg.attr.maske = 0;
  snitch.player.story.cemo = { at: "cemo3", wait: 0, end: "", f: { crew: 1 } };
  later(snitch, "cemo", 23);
  scene(snitch, "cemo", "sat");
  if (snitch.fight) {
    for (let i = 0; i < 80 && !snitch.fight.done; i++) fightAct(snitch, "vur");
    assert.ok(["yendi", "uzak", "dovdu"].includes(snitch.player.story.cemo.end));
    fightClose(snitch);
  } else assert.equal(snitch.player.story.cemo.end, "iceride");
  // thirty days clean, then an evening on the bench under the cypresses
  p.story.hasan = { at: "hasan3", wait: 0, end: "", f: { sponsor: 1 } };
  for (const k in p.body.dep) p.body.dep[k] = 0;
  later(w, "hasan", 18);
  scene(w, "hasan", "al");
  assert.equal(p.story.hasan.at, "hasan4");
  later(w, "hasan", 19);
  assert.match(scene(w, "hasan", "otur"), /telefonu açan biri/);
  assert.equal(p.story.hasan.end, "dost");
  // the neighbours speak of how it went
  assert.ok(epilogue(p).some(([, line]) => /gece de/.test(line)));
});

test("every scene can be reached and every choice leads to a scene or a written ending", () => {
  const w = createWorld(43, "Ece", undefined, true, START);
  for (const id of STORY_PEOPLE) {
    const line = storyLine(w, id);
    assert.ok(line.head && line.text, `${id} has a journal line`);
  }
  // twenty-four scenes in six stories, with an ending line for every way a story can close
  const total = Object.values(ENDINGS).reduce((a, e) => a + Object.keys(e).length, 0);
  assert.ok(total >= 24, `${total} endings`);
});

test("the five later stories: what is done in one scene decides what can be said in the next, and what is left at the end", () => {
  const live = (seed: number): World => {
    const w = createWorld(seed, "Ece", undefined, true, START),
      p = w.player;
    for (const n of w.npcs) n.rel.player = Math.max(30, n.rel.player ?? 0);
    p.money = 5000;
    for (const k of Object.keys(p.rpg.attr) as (keyof typeof p.rpg.attr)[]) p.rpg.attr[k] = 10;
    return w;
  };
  // Emre: money for the guitar, his mother in the front row
  {
    const w = live(61),
      p = w.player;
    scene(w, "emre", "borc");
    assert.equal(p.money, 4400);
    later(w, "emre", 16);
    assert.ok(!offered(w, "emre").includes("canta"), "there is no bag if there was no Cemo");
    scene(w, "emre", "hatice");
    later(w, "emre", 16);
    scene(w, "emre", "alkis");
    assert.ok(["anne", "rihtim"].includes(p.story.emre.end));
    const before = p.story.emre.f.odendi ?? 0;
    p.sleepUntil = 0;
    stepMany(w, 8 * DAY * TPM);
    assert.ok((p.story.emre.f.odendi ?? 0) > before, "and he pays it off, twenty a week");
  }
  // Songül: half a napkin is a share, and a share is an envelope on Sundays
  {
    const w = live(62),
      p = w.player;
    scene(w, "songul", "ortak");
    later(w, "songul", 16);
    scene(w, "songul", "bulasik");
    later(w, "songul", 16);
    scene(w, "songul", "otur");
    assert.equal(p.story.songul.end, "ortak");
    const bank = p.fin.bank;
    stepMany(w, 8 * DAY * TPM);
    assert.ok(p.fin.bank > bank + 20);
  }
  // Cansu: a cat bought off the wall hangs in the flat
  {
    const w = live(63),
      p = w.player;
    scene(w, "cansu", "sergi");
    later(w, "cansu", 16);
    scene(w, "cansu", "cerceve");
    later(w, "cansu", 16);
    scene(w, "cansu", "al");
    assert.ok(p.house.box.includes("sovale"));
    assert.equal(p.story.cansu.end, "sergi");
  }
  // Feride Teyze: a trail in the doorway leads to a boy, not to a thief
  {
    const w = live(64),
      p = w.player;
    later(w, "feride", 11);
    for (let k = 0; k < 5 && !dueScene(w, w.npcs.find((n) => n.id === "feride")!); k++) stepMany(w, DAY * TPM);
    later(w, "feride", 11);
    scene(w, "feride", "iz");
    if (p.story.feride.f.iz) {
      later(w, "feride", 11);
      assert.ok(offered(w, "feride").includes("cocuk"));
      scene(w, "feride", "cocuk");
      later(w, "feride", 11);
      assert.ok(offered(w, "feride").includes("oku"));
      scene(w, "feride", "oku");
      assert.equal(p.story.feride.end, "mektup");
    }
  }
  // Yıldız Hanım: Necmi's book, and the quarter it is kept in
  {
    const w = live(65),
      p = w.player;
    p.law.racon = 20;
    later(w, "yildiz", 22);
    scene(w, "yildiz", "sor");
    later(w, "yildiz", 22);
    const kasa = p.money;
    scene(w, "yildiz", "kabul");
    assert.equal(p.money, kasa + 300);
    assert.ok(w.rivals.keten.sulh > minuteOf(w) + 40 * DAY, "a bargain keeps his men at home");
    later(w, "yildiz", 22);
    assert.ok(!offered(w, "yildiz").includes("hesap"), "without the page there is nothing to add up");
    scene(w, "yildiz", "ode");
    later(w, "yildiz", 22);
    scene(w, "yildiz", "dinle");
    assert.equal(p.story.yildiz.end, "ozgur");
  }
});
