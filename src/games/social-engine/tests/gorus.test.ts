// One of one's own is inside, and somebody waits at home (sim/crime/gorus.ts): the first word of a mother, a door that can be knocked at, an envelope of
// a Friday, a pane of glass of a Sunday; what comes of looking after them, and of not.
import test from "node:test";
import assert from "node:assert/strict";
import type { World } from "../core/types.ts";
import { DAY, TPM, dayOf, dowOf, hm, minuteOf, todOf } from "../core/time.ts";
import { createWorld } from "../sim/create.ts";
import { step } from "../sim/engine.ts";
import { agenda } from "../sim/time/agenda.ts";
import { answer } from "../sim/phone.ts";
import { decodeSave, encodeSave } from "../sim/save.ts";
import { findPath } from "../sim/path.ts";
import { findTarget } from "../sim/player.ts";
import { serviceAct, serviceView } from "../sim/services.ts";
import { ABLE, crewMinute } from "../sim/crime/crew.ts";
import { eveGelen, gorusMinute, gorusNow, haneNear, iceride, kapi, zarfTutar } from "../sim/crime/gorus.ts";
import { hold } from "../sim/body/vice.ts";
import { CAM, EVE, HANE } from "../world/crime/tani.ts";

const INSIDE = "baris";
/** A crew of four, one of them inside for three weeks since yesterday. Day 41 is a Monday. */
function life(seed = 5, sadik = 60): World {
  const w = createWorld(seed, "Ada", undefined, true, {}),
    p = w.player;
  w.tick = (41 * DAY + hm(11) - 300) * TPM;
  Object.assign(p, { x: 24.5, y: 20.5, money: 4000, hunger: 10, energy: 90 });
  p.career.next = p.rent.due = p.phone.plan = 1e9;
  if (p.family) p.family.next = 1e9;
  for (const id of [INSIDE, "mahmut", "ferhat", "kamil"]) {
    p.crew.hands.push({ id, sadik, ucret: ABLE[id].ucret, job: "bos", turf: "carsi", since: 0, usta: 0, out: 0, why: "", borc: 0, goz: 0 });
    p.phone.who.push(id);
  }
  p.crew.kasa = 900;
  Object.assign(p.crew.hands[0], { out: minuteOf(w) + 20 * DAY, why: "icerde" });
  return w;
}
const at = (w: World, m: number): void => void (w.tick = (m - 300) * TPM);
const days = (w: World, n: number, each?: () => void): void => {
  const from = minuteOf(w);
  for (let m = from + 1; m <= from + n * DAY; m++) {
    at(w, m);
    crewMinute(w, m);
    gorusMinute(w, m);
    each?.();
  }
};
const man = (w: World) => w.player.crew.hands.find((h) => h.id === INSIDE)!;
const act = (w: World, id: string) => serviceView(w, `hane:${INSIDE}`).groups.flatMap((g) => g.actions).find((a) => a.id === id)!;

test("the day after, a mother writes; what is promised to her comes out of the box of a Friday, and nobody has to think of it", () => {
  const w = life();
  days(w, 1);
  const q = w.player.phone.msgs.find((x) => x.from === "anne")!;
  assert.ok(q && q.opts!.length === 2 && !/[{}]/.test(q.text));
  assert.equal(w.player.phone.msgs.filter((x) => x.from === "anne").length, 1, "once");
  assert.equal(answer(w, q.id, "soz"), HANE.soz);
  assert.equal(man(w).aile!.soz, 1);
  const was = man(w).sadik,
    kasa = w.player.crew.kasa,
    others = w.player.crew.hands[1].sadik;
  while (dowOf(minuteOf(w)) !== 5) days(w, 1 / 24);
  assert.ok(man(w).aile!.son! > minuteOf(w) - DAY);
  assert.ok(w.player.crew.kasa <= kasa - zarfTutar(man(w)));
  assert.ok(man(w).sadik > was && w.player.crew.hands[1].sadik > others, "the others have heard of it");
  // a box with nothing in it promises nothing
  const v = life();
  days(v, 1);
  answer(v, v.player.phone.msgs.find((x) => x.from === "anne")!.id, "soz");
  v.player.crew.kasa = 0;
  days(v, 6);
  assert.equal(man(v).aile!.son, undefined);
  assert.ok(v.player.phone.msgs.some((x) => x.from === "anne" && x.text === HANE.bos), "and that is said");
  const r = life();
  days(r, 1);
  const had = man(r).sadik;
  assert.equal(answer(r, r.player.phone.msgs.find((x) => x.from === "anne")!.id, "yok"), HANE.sus);
  assert.ok(man(r).sadik < had);
});

test("the door is on the map, can be walked to, and is there only while somebody waits behind it", () => {
  const w = life(),
    p = w.player,
    [x, y] = kapi(w, INSIDE)!;
  assert.equal(haneNear(w), null);
  assert.ok(findPath(24.5, 20.5, x, y), "one can walk there");
  Object.assign(p, { x, y: y + 0.2 });
  for (const n of w.npcs) n.hidden = "away";
  assert.equal(findTarget(w)?.id, `hane:${INSIDE}`);
  const v = serviceView(w, `hane:${INSIDE}`);
  assert.match(v.title, /Barış'ın evi/);
  assert.ok(!/undefined|NaN|\{\w+\}/.test(JSON.stringify(v)));
  at(w, 42 * DAY + hm(23));
  assert.equal(haneNear(w), null, "not in the middle of the night");
  at(w, 42 * DAY + hm(12));
  man(w).out = 0;
  man(w).why = "";
  assert.equal(haneNear(w), null);
  assert.notEqual(findTarget(w)?.id, `hane:${INSIDE}`);
  assert.match(serviceView(w, `hane:${INSIDE}`).sub, /Kimse açmadı/);
});

test("an envelope by hand once a week, what has run out once a week, tea only for whoever brings news", () => {
  const w = life(),
    p = w.player,
    v = zarfTutar(man(w));
  let had = p.money,
    was = man(w).sadik;
  assert.ok(HANE.zarf.includes(serviceAct(w, `hane:${INSIDE}`, "zarf", 0)));
  assert.equal(had - p.money, v);
  assert.ok(man(w).sadik >= was + 6);
  assert.ok(act(w, "zarf").off);
  assert.equal(serviceAct(w, `hane:${INSIDE}`, "zarf", 0), "Yetmiyor.");
  had = p.money;
  was = man(w).sadik;
  const need = HANE.ihtiyac.find(([ne]) => act(w, "eksik").label.startsWith(ne))!;
  assert.equal(serviceAct(w, `hane:${INSIDE}`, "eksik", 0), need[2]);
  assert.equal(had - p.money, need[1]);
  assert.ok(man(w).sadik > was && act(w, "eksik").off);
  assert.ok(act(w, "cay").off, "nothing to tell yet");
  man(w).aile!.gor = minuteOf(w) - DAY;
  assert.equal(act(w, "cay").off, undefined);
  assert.ok(HANE.cay.includes(serviceAct(w, `hane:${INSIDE}`, "cay", 0)));
  assert.equal(p.held, "gorus");
  assert.ok(p.sleepUntil - minuteOf(w) === 30);
  // by hand counts for more than out of the box, and an empty pocket for nothing
  const e = life();
  e.player.money = e.player.fin.bank = 0;
  assert.ok(act(e, "zarf").off && act(e, "eksik").off);
  assert.equal(serviceAct(e, `hane:${INSIDE}`, "zarf", 0), "Yetmiyor.");
  assert.equal(man(e).aile?.son, undefined);
});

test("of a Sunday a minibus goes to the glass: three things can be said there, and the day is gone with it", () => {
  const w = life(),
    p = w.player;
  assert.ok(!gorusNow(w));
  assert.ok(agenda(w, 8).some((q) => q.id === "gorus"));
  while (dowOf(minuteOf(w)) !== 6) days(w, 1);
  at(w, dayOf(minuteOf(w)) * DAY + hm(9));
  assert.ok(gorusNow(w));
  for (let i = 0; i < 3; i++) {
    const v = decodeSave(encodeSave(w)),
      q = v.player,
      was = man(v).sadik;
    assert.equal(serviceAct(v, "gorus", `git:${INSIDE}`, 0), CAM.yol);
    assert.ok(q.crew.cam && serviceView(v, "gorus").title === "Görüş camı");
    const said = serviceAct(v, "gorus", `cam:${i}`, 0);
    assert.ok(said.length > 20 && !/[{}]/.test(said));
    assert.equal(q.crew.cam, undefined);
    assert.equal(q.held, "gorus");
    assert.ok(q.sleepUntil - minuteOf(v) >= 200);
    assert.equal(man(v).sadik > was, i < 2);
    q.held = null;
    q.sleepUntil = 0;
    assert.ok(serviceView(v, "gorus").groups[0].actions[0].off, "once a week");
    assert.ok(q.energy < 90);
  }
  at(w, minuteOf(w) + 3 * 60);
  assert.ok(!gorusNow(w));
  assert.equal(serviceAct(w, "gorus", `git:${INSIDE}`, 0), "");
  void p;
});

test("whoever is looked after says nothing and comes to one's door; whoever is not is counted by the street, and has long nights to think in", () => {
  let talked = 0,
    silent = 0;
  for (let seed = 1; seed <= 24; seed++) {
    const good = life(seed, 55),
      bad = life(seed, 55);
    good.player.crew.kasa = bad.player.crew.kasa = 9000;
    days(good, 1);
    days(bad, 1);
    answer(good, good.player.phone.msgs.find((x) => x.from === "anne")!.id, "soz");
    days(good, 18.5);
    days(bad, 18.5);
    assert.equal(good.player.law.charges.length, 0, "nothing is said by somebody who is thought of");
    if (bad.player.law.charges.length) {
      talked++;
      assert.equal(bad.player.law.charges.length, 1, "and it is said once");
    } else silent++;
    for (const i of [1, 2, 3]) assert.ok(bad.player.crew.hands[i].sadik < good.player.crew.hands[i].sadik - 3, "the others have counted");
    days(good, 2);
    days(bad, 2);
    assert.equal(iceride(good).length + iceride(bad).length, 0);
    const word = (w: World): string => w.player.phone.msgs.filter((q) => q.from === INSIDE).at(-1)?.text ?? "";
    assert.equal(word(good), HANE.dondu.replace("{ad}", "Kurye Barış"));
    assert.equal(word(bad), HANE.kirgin.replace("{ad}", "Kurye Barış"));
    assert.ok(man(good).sadik > man(bad).sadik + 20);
    assert.equal(man(good).aile, undefined);
  }
  assert.ok(talked >= 5 && silent >= 5, `${talked} talked, ${silent} did not`);
});

test("and the other way round: while one is inside oneself, one's own people knock at one's own door", () => {
  const w = life(5, 70),
    p = w.player;
  man(w).out = 0;
  man(w).why = "";
  p.love = { ...p.love, who: "elif", stage: 4, huzur: 50 };
  hold(w, "cezaevi", 20 * DAY);
  const kasa = p.crew.kasa;
  days(w, 14);
  assert.ok(p.crew.f.eve! >= 1 && p.crew.kasa < kasa);
  assert.ok(p.love.huzur > 50);
  assert.equal(eveGelen(w), EVE[1].replace("{kim}", "Elif"));
  assert.equal(eveGelen(w), "", "said once");
  // a crew that is not one's own any more knocks nowhere
  const v = life(5, 30);
  hold(v, "cezaevi", 20 * DAY);
  days(v, 14);
  assert.equal(v.player.crew.f.eve, undefined);
});

test("a life with nobody inside is asked nothing, and one in the middle of it survives a save", () => {
  const w = createWorld(12);
  for (let i = 0; i < 2 * DAY * TPM; i++) step(w);
  assert.ok(!w.player.phone.msgs.some((q) => q.from === "anne") && !agenda(w, 14).some((q) => q.id === "gorus"));
  const v = life();
  days(v, 2);
  const back = decodeSave(encodeSave(v));
  assert.deepEqual(back.player.crew.hands, v.player.crew.hands);
  for (let i = 0; i < DAY * TPM; i++) step(back);
  assert.ok(todOf(minuteOf(back)) >= 0);
});
