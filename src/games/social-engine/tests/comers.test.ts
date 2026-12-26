// The neighbours' own years: that the street stays forty-nine and stays itself, that nobody goes who is in the middle of something,
// that whoever comes after is somebody else behind the same bell, and that everything said on the way can be read and answered.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import type { World } from "../core/types.ts";
import { DAY, TPM, dateOf, hm, minuteOf, todOf } from "../core/time.ts";
import { PEOPLE, WOMEN } from "../world/people.ts";
import { COMING, FAREWELL, FIRST, LAST, LEAVING, NEWS, WED, WHY, WIDOW, type Said } from "../world/people/comers.ts";
import { createWorld } from "../sim/create.ts";
import { step } from "../sim/engine.ts";
import { bornAs, comersMinute, replace, tied, yearsGoBy } from "../sim/people/comers.ts";
import { npcEcel, tabloOdds } from "../sim/body/fate.ts";
import { momentAct, momentView, quietWay } from "../sim/work/career.ts";
import { newSpouse } from "../sim/family/household.ts";
import { makeKid } from "../sim/family/child.ts";
import { bringForward, decodeSave, encodeSave } from "../sim/save.ts";
import { fitNpc } from "../sim/people/npc.ts";
import { beginPass, endPass, passMinute, passTo, resumePass } from "../sim/time/pass.ts";
import { tell } from "../sim/time/diary.ts";

const street = (seed = 5): World => {
  const w = createWorld(seed, "Deniz", undefined, true, { sex: "k", age: 26, ev: "isci", town: "van" });
  w.folk = { y: 2017, plan: [], pairs: {}, log: [] };
  return w;
};
const by = (w: World, id: string): World["npcs"][number] => w.npcs.find((n) => n.id === id)!;
/** Ten past ten on the first of January of a year. */
function newYear(w: World, y: number): void {
  let d = Math.floor((y - 2017) * 365.2) - 120;
  while (dateOf(d * DAY).y < y) d++;
  w.tick = (d * DAY + hm(10, 10) - 300) * TPM;
  comersMinute(w, minuteOf(w));
}

test("everything said on the way is readable, whoever it is about, and can be answered with an empty pocket", () => {
  const w = street();
  w.player.money = w.player.fin.bank = 0;
  let read = 0;
  const lists: [string, Said[]][] = [["cenaze", FAREWELL], ["veda", LEAVING], ["dugun", WED], ["yeni", COMING], ["es", [WIDOW]]];
  for (const n of w.npcs) for (const [k, list] of lists) for (const q of list) {
    w.folk!.now = { text: "x", was: n.name, look: n.look, rel: 0, friends: ["nuri"] };
    n.kin = n.id.length % 2 ? "yeğeni" : "";
    w.player.career.at = { k: "aile", id: "mahalle", m: 0, what: `${k}:${q.id}:${n.id}:${k === "dugun" ? "cemil" : ""}` };
    const v = momentView(w)!;
    assert.ok(v.ways.length >= 1, `${k} ${q.id} leaves a way out of an empty pocket`);
    const said = momentAct(w, v.ways[v.ways.length - 1].id);
    for (const t of [k === "cenaze" || k === "veda" || k === "es" ? "" : v.text, said, ...v.ways.map((x) => x.label)]) assert.doesNotMatch(t, /[{}]|undefined|null|NaN| {2}/, `${k} ${q.id} for ${n.title}: ${t}`);
    assert.equal(w.player.career.at, null);
    assert.ok(w.player.money >= 0 && w.player.fin.bank >= 0);
    read++;
  }
  assert.ok(read > 1000);
  // the words themselves
  const all = [...lists.flatMap(([, l]) => l.flatMap((q) => [q.text, ...q.ways.flatMap((x) => [x[0], x[2], x[4] ?? ""])])), ...Object.values(NEWS).flat(), ...Object.values(WHY).flat()];
  for (const t of all) assert.equal((t.match(/"/g) ?? []).length % 2, 0, t);
  assert.equal(new Set(lists.flatMap(([, l]) => l.map((q) => q.id))).size, lists.reduce((s, [, l]) => s + l.length, 0), "no two of them share a name");
  assert.equal(new Set([...FIRST.k, ...FIRST.e]).size, FIRST.k.length + FIRST.e.length);
  assert.ok(FIRST.k.length > WOMEN.size && FIRST.e.length > PEOPLE.length - PEOPLE.filter((q) => WOMEN.has(q.id)).length, "there is always a name nobody in the street has yet");
  assert.ok(LAST.every((q) => !PEOPLE.some((p) => p.name.endsWith(` ${q}`))));
});

test("sixty years of it: forty-nine people, the same doors and the same nicknames, nobody older than anybody gets, two changes a year at most", () => {
  for (const seed of [1, 2, 3, 4, 5, 6]) {
    const w = street(seed),
      was = new Map(w.npcs.map((n) => [n.id, { ...n }]));
    for (let y = 2018; y <= 2077; y++) {
      const before = w.folk!.log.length ? w.folk!.log.at(-1)! : null;
      yearsGoBy(w, y);
      const of = w.folk!.log.slice(before ? w.folk!.log.indexOf(before) + 1 : 0).filter((q) => q.k === "cenaze" || q.k === "veda");
      assert.ok(of.length <= 2, `${y}: ${of.length} went`);
      if (y < 2019) assert.equal(of.length, 0, "whoever has only just learnt the names is left alone for a while");
      assert.equal(w.npcs.length, 49);
      assert.equal(new Set(w.npcs.map((n) => n.id)).size, 49);
      assert.equal(new Set(w.npcs.map((n) => n.name)).size, 49, `${seed}/${y}: two with one name`);
      for (const n of w.npcs) {
        assert.ok(n.age >= 18 && n.age <= 98, `${n.title} at ${n.age}`);
        assert.equal(n.title, was.get(n.id)!.title);
        assert.deepEqual(n.job, was.get(n.id)!.job);
        assert.ok(Object.values(n.rel).every((v) => Number.isFinite(v) && Math.abs(v) <= 100));
      }
    }
    const changed = w.npcs.filter((n) => n.gen).length,
      old = w.npcs.filter((n) => n.age >= 74).length;
    assert.ok(changed >= 30, `seed ${seed}: in sixty years most doors have had somebody else open them (${changed})`);
    assert.ok(old <= 12, `seed ${seed}: ${old} past seventy-four`);
    assert.ok(w.npcs.filter((n) => n.gen).every((n) => bornAs(n).startsWith("asıl adı")));
    // whoever is married is married to one another
    for (const [a, b] of Object.entries(w.folk!.pairs)) assert.equal(w.folk!.pairs[b], a);
  }
});

test("nobody goes who is in the middle of something with the player", () => {
  const w = street(),
    p = w.player,
    m = minuteOf(w);
  for (const [id, tie] of Object.entries<() => unknown>({
    elif: () => Object.assign(p.love, { who: "elif", stage: 2 }),
    cemil: () => p.phone.ious.push({ who: "cemil", v: 50, due: m + DAY }),
    nuri: () => p.phone.meets.push({ who: "nuri", m: m + DAY, place: "x", x: 1, y: 1, st: "soz" }),
    selin: () => (p.errand = { from: "selin", to: "arif", what: "x", pay: 1, due: m + DAY }),
    baris: () => p.crew.hands.push({ id: "baris" } as World["player"]["crew"]["hands"][number]),
    kaan: () => (p.story.kaan = { at: "bir", wait: 0, end: "", f: {} }),
    aylin: () => p.love.kids.push(makeKid(w, m - 5 * 365 * DAY, "aylin", "Ege")),
    halil: () => (p.service.wait = "halil"),
  })) {
    assert.equal(tied(w, id), false, `${id} at first`);
    tie();
    assert.equal(tied(w, id), true, id);
  }
  assert.ok(tied(w, "arif"), "both ends of an errand");
  // however old they are
  for (const id of ["cemil", "nuri", "halil"]) by(w, id).age = 97;
  for (let y = 2019; y < 2023; y++) newYear(w, y);
  for (const id of ["cemil", "nuri", "halil"]) assert.equal(by(w, id).gen, undefined, id);
});

test("somebody else behind the same bell: a new face, a new name, the old post; half forgotten and half remembered", () => {
  const w = street(8),
    p = w.player,
    n = by(w, "cemil"),
    was = structuredClone(n);
  n.rel.player = 80;
  p.met.cemil = { n: 40, day: 3, facts: 3, small: 0, news: 0 };
  p.phone.who.push("cemil");
  p.phone.msgs.push({ id: 900, from: "cemil", m: 1, text: "Gel de keseyim", kind: "bilgi" });
  by(w, "nuri").rel.cemil = 70;
  const first = replace(w, "cemil", "cenaze");
  assert.ok(FIRST.e.includes(first) && n.name.startsWith(first) && n.name !== was.name);
  assert.ok(n.age < was.age - 15 && n.age >= 21);
  assert.notDeepEqual(n.look, was.look);
  assert.equal(n.look.extra & 8, was.look.extra & 8, "the apron hangs where it hung");
  assert.ok(n.rel.player! < 35 && by(w, "nuri").rel.cemil < 35);
  assert.ok(!p.met.cemil && !p.phone.who.includes("cemil") && !p.phone.msgs.some((q) => q.from === "cemil"));
  assert.ok(p.story.cemil.end, "whatever had not been told went with the one who might have told it");
  // and somebody stands behind the counter the next working day
  w.tick += 3 * DAY * TPM;
  for (let i = 0; i < DAY * TPM; i++) step(w);
  assert.ok(w.npcs.every((q) => Number.isFinite(q.x)));
  const v = decodeSave(encodeSave(w))!;
  assert.equal(by(v, "cemil").name, n.name);
  // and is still somebody else after having been put away: which of them they are, since when, whose child
  assert.ok(n.gen === 1 && n.since! >= 2017 && typeof n.kin === "string");
  assert.deepEqual([by(v, "cemil").gen, by(v, "cemil").since, by(v, "cemil").kin], [n.gen, n.since, n.kin]);
  // a life from when that was lost has it back: the name on the bell is not the one there was
  const lost = JSON.parse(JSON.stringify(w)) as World;
  for (const q of lost.npcs) for (const k of ["gen", "since", "kin"] as const) delete q[k];
  lost.folk!.log.push({ m: minuteOf(w), k: "yeni", a: "cemil", n: n.name });
  bringForward(lost);
  assert.deepEqual([by(lost, "cemil").gen, by(lost, "cemil").since, by(lost, "cemil").kin], [1, dateOf(minuteOf(w)).y, ""]);
  assert.ok(lost.npcs.every((q) => q.id === "cemil" || q.gen === undefined), "and nobody else is taken for somebody new");
  // a grudge is inherited whole
  const o = by(w, "kadir");
  o.rel.player = -60;
  replace(w, "kadir", "cenaze");
  assert.ok(o.rel.player === -60 || (!o.kin && o.rel.player === 0));
});

test("a morning in the street: it is said, asked about, and a fortnight later there is a light behind the bell again", () => {
  const w = street(11),
    p = w.player;
  by(w, "halil").rel.nuri = by(w, "nuri").rel.halil = 60;
  by(w, "halil").rel.player = 40;
  by(w, "nuri").rel.player = 10;
  p.routine.on = false;
  w.folk!.plan = [{ m: minuteOf(w) + DAY, k: "cenaze", a: "halil" }];
  const old = by(w, "halil").name;
  while (!p.career.at) {
    w.tick += TPM;
    comersMinute(w, minuteOf(w));
  }
  const v = momentView(w)!;
  assert.match(v.title, /eksik/);
  assert.match(v.text, /Halil Amca/);
  assert.notEqual(by(w, "halil").name, old);
  assert.ok(w.feed.some((q) => /Halil Amca/.test(q.text)));
  const at = by(w, "nuri").rel.player!;
  momentAct(w, v.ways[0].id);
  assert.ok(by(w, "nuri").rel.player! > at, "whoever was close to him has seen who came");
  const next = w.folk!.plan.find((q) => q.k === "yeni")!;
  assert.ok(next.m - minuteOf(w) >= 11 * DAY && next.m - minuteOf(w) <= 30 * DAY);
  w.tick = (next.m - 300) * TPM;
  comersMinute(w, minuteOf(w));
  const y = momentView(w)!;
  assert.match(y.text, new RegExp(by(w, "halil").name.split(" ")[0]));
  assert.equal(y.who.name, by(w, "halil").name.split(" ")[0]);
  momentAct(w, y.ways[0].id);
  assert.ok(p.met.halil && (by(w, "halil").rel.player ?? 0) > 5);
});

test("whoever is behind a counter every morning is told of an evening", () => {
  const w = street(11),
    p = w.player;
  w.folk!.plan = [{ m: minuteOf(w), k: "veda", a: "halil" }];
  const old = by(w, "halil").name;
  while (todOf(minuteOf(w)) !== hm(10, 10)) w.tick += TPM;
  p.held = "is";
  comersMinute(w, minuteOf(w));
  assert.ok(!p.career.at && by(w, "halil").name === old);
  p.held = null;
  while (todOf(minuteOf(w)) !== hm(20, 40)) w.tick += TPM;
  comersMinute(w, minuteOf(w));
  assert.ok(p.career.at && by(w, "halil").name !== old);
});

test("two of them sign one book, and one of one's own two glasses is not drunk", () => {
  const w = street(12);
  w.folk!.plan = [{ m: 0, k: "dugun", a: "burak", b: "aylin" }];
  w.tick = (DAY * 3 + hm(10, 10) - 300) * TPM;
  comersMinute(w, minuteOf(w));
  assert.match(momentView(w)!.text, /Burak|Aylin/);
  momentAct(w, quietWay(w));
  assert.equal(w.folk!.pairs.burak, "aylin");
  // married to the player and past eighty
  const p = w.player;
  Object.assign(p.love, { who: "nuri", stage: 4, since: 0, huzur: 80, kids: [makeKid(w, -30 * 365 * DAY, "nuri", "Defne")] });
  p.love.es = newSpouse(w, by(w, "nuri"), minuteOf(w));
  by(w, "nuri").age = 84;
  w.folk!.plan = [{ m: 0, k: "cenaze", a: "nuri" }];
  w.tick += DAY * TPM;
  comersMinute(w, minuteOf(w));
  assert.match(momentView(w)!.text, /iki bardak/);
  momentAct(w, "0");
  assert.equal(p.love.stage, 0);
  assert.equal(p.love.who, null);
  assert.equal(p.love.kids.length, 1);
  assert.ok(p.done.dul);
});

test("a year that is told has them in it, nobody is asked twice, and an older life catches up with its birthdays", () => {
  const w = street(21),
    p = w.player;
  w.tick = Math.max(w.tick, (3 * 365 * DAY - 300) * TPM);
  p.fin.bank = 30000;
  p.routine.quiet = ["selam", "mesaj", "para", "saglik", "is", "aile"];
  p.service.st = "muaf";
  p.rent.due = minuteOf(w) + 20 * DAY;
  w.folk!.y = 2020;
  const pass = beginPass(w, passTo(w, "yil"), true),
    from = minuteOf(w);
  w.folk!.plan = [{ m: from + 60 * DAY + hm(3), k: "cenaze", a: "ismet" }, { m: from + 150 * DAY, k: "veda", a: "okan" }];
  let asked = 0;
  while (minuteOf(w) < pass.to) if (passMinute(w, pass).length) {
    if (p.career.at) {
      if (p.career.at.id === "mahalle") asked++;
      momentAct(w, quietWay(w));
    }
    w.fight = null;
    resumePass(w, pass);
  }
  endPass(w);
  assert.equal(asked, 0, "not of whoever has asked not to be");
  assert.ok(by(w, "ismet").gen && by(w, "okan").gen);
  assert.match(tell(w, pass).join(" "), /İsmet Bey|Okan Bey/);
  // a life saved before anybody had birthdays
  const v = createWorld(30, "Ada");
  v.tick = 900 * DAY * TPM;
  v.tick += ((hm(10, 10) - 300 + DAY) % DAY) * TPM - (v.tick % (DAY * TPM));
  while ((minuteOf(v) % DAY) !== hm(10, 10)) v.tick += TPM;
  const years = dateOf(minuteOf(v)).y - 2017;
  comersMinute(v, minuteOf(v));
  assert.equal(by(v, "nuri").age, PEOPLE.find((q) => q.id === "nuri")!.age + years);
  // how likely a year is to be a neighbour's last is the country's table, for whoever lives like anybody (more of it in fate.test.ts)
  const old = by(v, "nuri");
  assert.equal(npcEcel(v, old), tabloOdds(old.age, "e"));
  assert.ok(WOMEN.has("aylin"));
});

test("everything that may be written about a neighbour is put away with them", () => {
  // what a neighbour is, as core/types.ts has it, against what sim/people/npc.ts carries over
  const src = readFileSync(new URL("../core/types.ts", import.meta.url), "utf8"),
    from = src.indexOf("export type Npc = {"),
    keys = [...src.slice(from, src.indexOf("\n};", from)).matchAll(/^ {2}(\w+)\??:/gm)].map((q) => q[1]),
    kept = Object.keys(fitNpc(street(3).npcs[0]));
  assert.ok(keys.length > 40, String(keys.length));
  assert.deepEqual(keys.filter((k) => !kept.includes(k)), []);
});
