// Kaybolanlar Kulübü, the closed house of Kadıköy (sim/play/kayip.ts): a laundry by day, a broadcast by night; three nights at its door, a question, a
// member; three callers a night, a third line that says nothing, and a shelf that is emptied into the streets.
import test from "node:test";
import assert from "node:assert/strict";
import { DAY, TPM, dayOf, hm, minuteOf, todOf } from "../core/time.ts";
import type { World } from "../core/types.ts";
import { createWorld } from "../sim/create.ts";
import { stepMany } from "../sim/engine.ts";
import { gec } from "../sim/gecis.ts";
import { talkStart } from "../sim/player.ts";
import { talkChoose } from "../sim/people/reply.ts";
import { findTarget } from "../sim/reach.ts";
import { decodeSave, encodeSave } from "../sim/save.ts";
import { serviceAct, serviceView } from "../sim/services.ts";
import { momentAct, momentView } from "../sim/work/career.ts";
import { semtiGetir, semtOf } from "../world/areas/index.ts";
import type { Kulup, Sahne } from "../world/areas/kulup.ts";
import { FIRST, SERVICES, SPOTS, areaName, buildingById, venueAt } from "../world/district.ts";
import { ATTR_LABELS } from "../sim/rpg.ts";

await semtiGetir("kadikoy");
const K = semtOf("kadikoy")!.kulup as Kulup;
const well = (w: World): void => void Object.assign(w.player, { hunger: 10, energy: 90, thirst: 0 });
function until(w: World, m: number): void {
  while (minuteOf(w) < m && !w.over) {
    well(w);
    if (w.player.career.at && w.player.career.at.k !== "kulup") momentAct(w, momentView(w)!.ways[0].id);
    stepMany(w, TPM);
  }
}
const next = (w: World, tod: number): number => minuteOf(w) + ((tod - todOf(minuteOf(w)) + DAY) % DAY || DAY);
const before = (w: World): void => {
  const [x, y] = buildingById(K.ev).door!.out;
  Object.assign(w.player, { x: x + 0.5, y: y + 0.5, seat: null, held: null, sleepUntil: 0 });
};
const inside = (w: World): boolean => venueAt(w.player.x, w.player.y)?.id === K.ev;
function there(seed = 5): World {
  const w = createWorld(seed);
  until(w, hm(12));
  w.player.done["semt:kadikoy"] = 1;
  w.player.money = 500;
  gec(w, "kadikoy");
  return w;
}
/** Three nights with an ear to the glass, and an answer at the hatch. */
function joined(seed = 5, answer = "0"): World {
  const w = there(seed);
  for (let i = 0; i < 3; i++) {
    until(w, next(w, hm(0, 20)));
    before(w);
    serviceAct(w, "kopuk", "dinle", 0);
  }
  until(w, next(w, hm(0, 20)));
  before(w);
  serviceAct(w, "kopuk", "kapak", 0);
  momentAct(w, answer);
  return w;
}
/** A night inside: at the microphone, with the first way every time unless told otherwise. */
function onAir(w: World, way: (id: string, what?: string) => string = () => "0"): string[] {
  until(w, next(w, hm(23, 50)));
  before(w);
  w.player.energy = 90;
  serviceAct(w, "kopuk", "gir", 0);
  assert.ok(inside(w), "one is inside");
  const said = [serviceAct(w, "kayip", "mikrofon", 0)];
  for (let i = 0; i < 6 && w.player.career.at?.k === "kulup"; i++) said.push(momentAct(w, way(w.player.career.at.id, w.player.career.at.what)));
  return said;
}

test("by day it is a laundry, and nothing about it says otherwise", () => {
  const w = there();
  before(w);
  assert.equal(findTarget(w)?.id, "kopuk");
  w.player.closet.kir = 60;
  const v = serviceView(w, "kopuk");
  assert.doesNotMatch(JSON.stringify(v), /Kaybolanlar|kulüp|kulub/i);
  assert.match(serviceAct(w, "kopuk", "yika", 0), /beyaz/);
  assert.equal(w.player.closet.kir, 0);
  assert.ok(w.player.sleepUntil > minuteOf(w), "it takes its time");
  until(w, minuteOf(w) + 50);
  before(w);
  for (const id of ["kutu", "yedi"]) assert.ok(serviceAct(w, "kopuk", id, 0).length > 20);
  assert.ok(!SERVICES.some((s) => s.id === "kayip"), "the map does not give it away");
  assert.equal(serviceAct(w, "kopuk", "gir", 0), "Makine sessiz.");
  // the door is a wall for whoever walks at it, at any hour
  before(w);
  w.player.my = -1;
  stepMany(w, 60);
  assert.ok(!inside(w));
  assert.ok(!w.toast || !/kilitli/.test(w.toast.text), "and it does not say that it is a door");
});

test("three nights at the glass, one question, and one is the forty-first", () => {
  const w = there();
  until(w, next(w, hm(23, 45)));
  before(w);
  stepMany(w, TPM * 2);
  assert.equal(w.toast?.text, K.duyuldu, "one hears it in passing");
  assert.match(serviceAct(w, "kopuk", "dinle", 0), /su/);
  assert.equal(serviceAct(w, "kopuk", "dinle", 0) === "" || w.player.kayip!.duydu === 1, true, "once a night");
  assert.equal(serviceView(w, "kopuk").groups!.at(-1)!.actions.some((a) => a.id === "gir"), false);
  const v = joined(9);
  assert.ok(v.player.kayip?.uye);
  assert.ok(inside(v));
  assert.equal(areaName(v.player.x, v.player.y), "Kaybolanlar Kulübü");
  const back = decodeSave(encodeSave(v));
  assert.deepEqual(back.player.kayip, v.player.kayip);
  // told that one has lost nothing, she shuts it: and it can be tried again the night after
  let shut = 0;
  for (let seed = 1; seed < 9 && !shut; seed++) {
    const x = joined(seed, "4");
    if (x.player.kayip!.uye) continue;
    shut = 1;
    assert.ok(!inside(x));
    until(x, next(x, hm(0, 20)));
    before(x);
    serviceAct(x, "kopuk", "kapak", 0);
    momentAct(x, "1");
    assert.ok(x.player.kayip!.uye);
  }
  assert.ok(shut, "somebody was sent home");
});

test("the two of them are at the microphones at night, three have come to listen, and all have gone home by day", () => {
  const w = joined(4);
  until(w, next(w, hm(0, 30)));
  const in_ = (): string[] => w.npcs.filter((n) => !n.hidden && venueAt(n.x, n.y)?.id === K.ev).map((n) => n.id);
  for (const id of K.sunan) assert.ok(in_().includes(id), `${id} is there`);
  assert.equal(in_().filter((id) => K.gelen.includes(id)).length, 3);
  for (const n of w.npcs.filter((q) => K.gelen.includes(q.id) && in_().includes(q.id))) assert.ok(SPOTS[n.act.spot!].sit, `${n.id} sits`);
  until(w, next(w, hm(4)));
  assert.deepEqual(in_(), []);
  until(w, next(w, hm(14)));
  for (const id of [...K.sunan, ...K.gelen]) assert.notEqual(w.npcs.find((n) => n.id === id)!.hidden, "away");
});

test("nobody is late to their own broadcast: whoever is still on the way when it begins is at the microphone", () => {
  for (const seed of [2, 6]) {
    const w = there(seed);
    for (let i = 0; i < 3; i++) {
      until(w, next(w, hm(0, 30)));
      for (const id of K.sunan) {
        const n = w.npcs.find((q) => q.id === id)!;
        assert.ok((n.flu ?? 0) > minuteOf(w) || (n.hurt ?? 0) > minuteOf(w) || venueAt(n.x, n.y)?.id === K.ev, `${seed}, night ${i}: ${id} is at ${n.x}, ${n.y}`);
      }
    }
  }
});

test("at half past two the lamp goes out and one stands in the street", () => {
  const w = joined(6);
  before(w);
  serviceAct(w, "kopuk", "gir", 0);
  assert.ok(inside(w));
  until(w, next(w, hm(2, 31)));
  assert.ok(!inside(w));
  assert.equal(w.place, "kadikoy", "and not in Daramcık");
});

test("three callers a night; then the third line; and in the end the lady with the noise book", () => {
  const w = joined(7);
  onAir(w);
  assert.equal(w.player.kayip!.yayin, 1);
  assert.equal(Object.keys(w.player.kayip!.arayan).length, 3);
  assert.ok(w.player.kayip!.dinleyen > 40);
  assert.equal(serviceAct(w, "kayip", "mikrofon", 0), "Bu gece olmaz.");
  for (let i = 0; i < 3; i++) onAir(w);
  assert.equal(w.player.kayip!.sessiz, 3);
  const said = onAir(w, (id) => (id === "son" ? "1" : "0"));
  assert.equal(w.player.kayip!.bitti, "koltuk");
  assert.match(said.at(-1)!, /sandalye/);
  assert.equal(Object.keys(w.player.kayip!.arayan).length, 15, "nobody rang twice while somebody had not rung at all");
  until(w, next(w, hm(0, 30)));
  const h = w.npcs.find((n) => n.id === "kad.huriye")!;
  assert.equal(venueAt(h.x, h.y)?.id, K.ev, "she has her chair");
  assert.match(serviceView(w, "kayip").sub!, /Huriye/);
  // what became of those who rang is heard by telephone
  until(w, minuteOf(w) + 6 * DAY);
  assert.ok(w.player.phone.msgs.some((q) => q.from === "kulup"));
});

test("to say on the air who she is ends it, and is held against one", () => {
  const w = joined(8);
  for (let i = 0; i < 4; i++) onAir(w, (id, what) => (id === "sessiz" && what === "2" ? "2" : "0"));
  assert.equal(w.player.kayip!.bitti, "ifsa");
  assert.ok((w.npcs.find((n) => n.id === "kad.huriye")!.rel.player ?? 0) < 0);
  onAir(w);
  assert.equal(w.player.career.at, null, "nobody comes any more");
});

test("what lies on the shelf goes back to whoever has lost it, and to nobody else", () => {
  const w = joined(3);
  for (const x of K.raf) assert.ok(w.npcs.some((n) => n.id === x.kimin), `${x.id}: ${x.kimin}`);
  serviceAct(w, "kayip", `al:${K.raf[1].id}`, 0);
  assert.equal(w.player.kayip!.el, K.raf[1].id);
  until(w, next(w, hm(13)));
  const ask = (id: string): string => {
    const n = w.npcs.find((q) => q.id === id)!;
    Object.assign(n, { hidden: null, x: 50.5, y: 11.5 });
    Object.assign(w.player, { x: 51.2, y: 11.5, seat: null, held: null, sleepUntil: 0 });
    w.convo = null;
    talkStart(w, id);
    assert.ok(w.convo!.opts.some((o) => o.id === "kayip"), "one can ask");
    talkChoose(w, "kayip");
    return w.convo!.text;
  };
  assert.ok(K.degil.includes(ask("kad.nazif")));
  assert.equal(w.player.kayip!.raf.length, 0);
  assert.equal(ask(K.raf[1].kimin), K.raf[1].oldu);
  assert.deepEqual(w.player.kayip!.raf, [K.raf[1].id]);
  assert.equal(w.player.kayip!.el, undefined);
});

test("a life that was in Kadıköy before the two of them were finds them there; and in Daramcık nothing of it is known", () => {
  const w = there(11);
  w.npcs = w.npcs.filter((n) => !K.sunan.includes(n.id));
  const v = decodeSave(encodeSave(w));
  until(v, next(v, hm(0, 30)));
  for (const id of K.sunan) assert.equal(venueAt(v.npcs.find((n) => n.id === id)!.x, v.npcs.find((n) => n.id === id)!.y)?.id, K.ev);
  const d = createWorld(12);
  assert.equal(d.place ?? FIRST, FIRST);
  until(d, minuteOf(d) + DAY);
  assert.equal(d.player.kayip, undefined);
  assert.equal(Object.keys(d.player.done).some((k) => k.startsWith("kulup:")), false);
});

test("its words: every check is on something one has, every mark means something, nobody is called twice", () => {
  const all: [string, Sahne][] = [["kapi", K.kapi], ["son", K.son], ...K.sessiz.map((s, i): [string, Sahne] => [`sessiz${i}`, s]), ...K.arayan.map((a): [string, Sahne] => [a.id, a])];
  for (const [id, s] of all) {
    assert.ok(s.ways.length >= 2 && s.text.length > 40, id);
    for (const [label, check, said, fx, no, fxNo] of s.ways) {
      assert.ok(label.length > 3 && label.length <= 44, `${id}: ${label}`);
      assert.equal(!!check, !!no, `${id}: ${label}`);
      if (check) assert.ok(check[0] in ATTR_LABELS && check[1] > 0 && check[1] < 8);
      for (const t of `${fx} ${fxNo ?? ""}`.trim().split(" ")) assert.match(t, /^[dmeiryx]-?\d+$/, `${id}: ${t}`);
      assert.ok(said.length < 260);
    }
  }
  assert.equal(new Set(K.arayan.map((a) => a.id)).size, K.arayan.length);
  assert.ok(K.arayan.length >= 15 && K.yayin.length >= 12 && K.raf.length === 12);
  assert.equal(K.donus.length, K.kapi.ways.length);
  // it is a house of its own: the programme it tips its hat to is not named
  assert.doesNotMatch(JSON.stringify(K), /Kaybedenler/);
  assert.equal(dayOf(0), 0);
});
