// Moving house to another quarter (sim/family/tasinma.ts): the paper on the door, the lorry in the morning, the first evening behind the new door; and
// that every kind of life can live there afterwards as it did in Daramcık.
import test from "node:test";
import assert from "node:assert/strict";
import { DAY, TPM, dayOf, hm, minuteOf, todOf } from "../core/time.ts";
import type { World } from "../core/types.ts";
import { createWorld } from "../sim/create.ts";
import { stepMany } from "../sim/engine.ts";
import { gec } from "../sim/gecis.ts";
import { homeId } from "../sim/movement.ts";
import { evSahibi, talkStart } from "../sim/player.ts";
import { decodeSave, encodeSave } from "../sim/save.ts";
import { serviceAct, serviceView } from "../sim/services.ts";
import { beginPass, endPass, passMinute, passTo, passWhy } from "../sim/time/pass.ts";
import { handOver } from "../sim/time/routine.ts";
import { hire, momentAct, momentView, bestWay } from "../sim/work/career.ts";
import { evSemti } from "../sim/yer.ts";
import { rentByPhone } from "../sim/phone.ts";
import { SEMTLER, ekle, semtiGetir } from "../world/areas/index.ts";
import { FIRST, SPOTS, buildingById, homeSpots, venueAt } from "../world/district.ts";
import { postOf } from "../world/work/jobs.ts";
import { semt as ornek } from "./fixtures/ornek-semt.ts";
import { KINDS, setUp } from "./watcher.ts";
import { fightAct, fightClose } from "../sim/crime/fight.ts";

await semtiGetir("kadikoy");
const well = (w: World): void => void Object.assign(w.player, { hunger: 10, energy: 90, thirst: 0 });
/** The agent's table, and the page of every other place that is reached from it. */
const groups = (w: World) => {
  const l = serviceView(w, "emlak").groups ?? [];
  return [...l, ...l.flatMap((g) => g.actions).filter((a) => a.id.startsWith("go:semtev:")).flatMap((a) => serviceView(w, a.id.slice(3)).groups ?? [])];
};
/** On until this minute; whatever is asked on the way is answered, but for the move itself. */
function until(w: World, m: number, stop: () => boolean = () => false): void {
  while (minuteOf(w) < m && !w.over && !stop()) {
    if (w.player.career.at && w.player.career.at.k !== "tasin") momentAct(w, bestWay(w));
    if (!w.player.held) well(w);
    stepMany(w, TPM);
  }
}
/** Tuesday the eighteenth of April at eleven, with money and one visit to Kadıköy behind one. */
function ready(seed = 5): World {
  const w = createWorld(seed);
  until(w, hm(11));
  w.player.done["semt:kadikoy"] = 1;
  w.player.money = 9000;
  return w;
}
const atDoor = (w: World): void => {
  const d = buildingById(homeId(w)).door!.out;
  Object.assign(w.player, { x: d[0] + 0.5, y: d[1] + 0.5, seat: null, sleepUntil: 0, held: null });
};
/** The whole day, with these answers. */
function move(w: World, ways = ["1", "0", "0"]): string[] {
  const said: string[] = [];
  until(w, w.player.tasin!.at - 2);
  atDoor(w);
  for (let i = 0; i < 600 && w.player.tasin && !w.over; i++) {
    if (w.player.career.at?.k === "tasin") said.push(momentAct(w, ways[Math.min(said.length, ways.length - 1)]));
    stepMany(w, TPM);
  }
  return said;
}

test("rooms in a quarter one has been to are on the agent's list, at that quarter's price; nothing is there for whoever has been nowhere", () => {
  const w = createWorld(5);
  until(w, hm(11));
  assert.ok(!groups(w).some((g) => /Kadıköy/.test(g.title)));
  w.player.done["semt:kadikoy"] = 1;
  const g = groups(w).find((q) => q.title === "Kadıköy · kiralık")!;
  assert.equal(g.lines!.length, 5);
  assert.match(g.lines![1][0], /Giriş kat 1\+1 · Menekşe Apartmanı/);
  assert.equal(g.lines![1][1], "₺1.320/ay");
  w.player.money = 100;
  assert.match(String(serviceAct(w, "emlak", "tasin:1:kadikoy", 0)), /tutuyor/);
  assert.equal(w.player.tasin, undefined);
});

test("the day of the move: carried, taken leave of, and looked at down the stairs", () => {
  const w = ready();
  const friend = w.npcs.find((n) => n.id === "nuri")!;
  friend.rel.player = 40;
  w.player.house.items = [];
  w.player.house.box = ["kitaplik", "lamba", "tv"];
  const money = w.player.money + w.player.fin.bank;
  assert.match(String(serviceAct(w, "emlak", "tasin:1:kadikoy", 0)), /Satılmış Usta yarın dokuzda/);
  assert.equal(Math.round(money - w.player.money - w.player.fin.bank), 1320 * 2 + 300);
  assert.match(String(serviceAct(w, "emlak", "tasin:2:kadikoy", 0)), /zaten sırada/);
  assert.equal(evSemti(w), FIRST, "one lives where one lived until the lorry has come");
  const said = move(w);
  assert.equal(said.length, 3, said.join("\n"));
  assert.ok(said.every((t) => t.length > 20 && !/[{}]|undefined/.test(t)));
  assert.equal(w.place, "kadikoy");
  assert.equal(evSemti(w), "kadikoy");
  assert.equal(w.player.home.rent, 1320);
  assert.equal(homeId(w), "kad.menekse");
  assert.equal(w.player.house.box.length, 3, "nothing breaks for whoever holds the blankets");
  assert.ok(w.player.done["tasin:soz"], "a visit was promised");
  assert.ok(SPOTS[homeSpots(homeId(w)).bed].x > 0, "there is a bed to sleep in");
});

test("done without them when nobody is at the door", () => {
  const w = ready(6);
  w.player.house.box = ["kitaplik", "lamba", "tv"];
  serviceAct(w, "emlak", "tasin:0:kadikoy", 0);
  until(w, w.player.tasin!.at - 60);
  Object.assign(w.player, { x: 111, y: 22, sleepUntil: 0 });
  until(w, w.player.tasin!.at + 200, () => !w.player.tasin);
  assert.equal(w.player.tasin, undefined);
  assert.equal(evSemti(w), "kadikoy");
  assert.equal(w.place, undefined, "one is still where one was");
  assert.equal(w.player.house.box.length, 2, "a box fell");
  assert.ok(w.player.phone.msgs.some((q) => q.from === "nakliye" && /Bir kutu düştü/.test(q.text)));
});

test("the rent goes to whoever the rooms belong to there, by hand or by telephone, and the lock is hers to change", () => {
  const w = ready(7);
  serviceAct(w, "emlak", "tasin:2:kadikoy", 0);
  move(w);
  assert.equal(evSahibi(w), "kad.huriye");
  w.player.rent.due = minuteOf(w) + 1;
  until(w, minuteOf(w) + 3);
  assert.equal(w.player.rent.owed, w.player.home.rent);
  const lady = w.npcs.find((n) => n.id === "kad.huriye")!;
  Object.assign(lady, { hidden: null, x: w.player.x + 0.8, y: w.player.y, path: [], goal: null, act: { type: "stand", until: minuteOf(w) + 30 } });
  assert.ok(talkStart(w, lady.id));
  assert.ok(w.convo!.opts.some((o) => o.id === "rent"));
  w.convo = null;
  w.player.fin.bank = 5000;
  assert.match(rentByPhone(w), /Kira gönderildi/);
  assert.equal(w.player.phone.msgs.at(-1)!.from, "kad.huriye");
  // three rents behind: down to the cellar of that quarter, not of Daramcık
  w.player.fin.bank = w.player.money = 0;
  for (let i = 0; i < 3; i++) {
    w.player.rent.due = minuteOf(w) + 1;
    until(w, minuteOf(w) + 3);
  }
  assert.equal(w.player.home.tier, 0);
  assert.equal(evSemti(w), "kadikoy");
});

test("other rooms across the stairs, and home again to a flat of one's own", () => {
  const w = ready(8);
  serviceAct(w, "emlak", "tasin:1:kadikoy", 0);
  move(w);
  until(w, dayOf(minuteOf(w)) * DAY + DAY + hm(11));
  w.player.money = 9000;
  assert.match(String(serviceAct(w, "emlak", "tasin:3:kadikoy", 0)), /Ihlamur Apartmanı/);
  assert.equal(homeId(w), "kad.ihlamur");
  w.player.props.push({ id: "daire1", kind: "daire", label: "Martı Apartmanı · 1+1", base: 285000, paid: 285000, let: false, cond: 80 });
  gec(w, FIRST);
  assert.match(String(serviceAct(w, "emlak", "otur:daire1", 0)), /Satılmış Usta/, "from another quarter that takes a lorry as well");
  gec(w, "kadikoy");
  move(w);
  assert.equal(evSemti(w), FIRST);
  assert.equal(w.player.home.kind, "mulk");
  assert.equal(w.player.home.prop, "daire1");
  assert.equal(homeId(w), "marti");
});

test("a post stays when the bus reaches it, and is given up when the move is to another city", () => {
  SEMTLER.push({ id: "bozkir", ad: "Bozkır", ilce: "cankaya", on: "orn.", otogar: true, getir: async () => ({ semt: ornek }) });
  ekle("bozkir", ornek);
  const w = ready(9);
  hire(w, postOf("lokanta"), 0, false);
  serviceAct(w, "emlak", "tasin:1:kadikoy", 0);
  move(w);
  assert.ok(w.player.career.job, "Kadıköy is a bus away");
  until(w, dayOf(minuteOf(w)) * DAY + DAY + hm(11));
  Object.assign(w.player, { money: 20000 });
  w.player.done["semt:bozkir"] = 1;
  gec(w, "kadikoy");
  assert.match(groups(w).find((g) => /Bozkır/.test(g.title))!.note!, /başka şehirde kalır/);
  serviceAct(w, "emlak", "tasin:1:bozkir", 0);
  assert.ok(w.player.tasin);
  move(w);
  assert.equal(evSemti(w), "bozkir");
  assert.equal(w.player.career.job, null);
  SEMTLER.pop();
});

test("whoever one is married to comes along, or does not hear of it", () => {
  const { w } = setUp(KINDS.indexOf("evli")),
    p = w.player;
  stepMany(w, 60 * TPM);
  Object.assign(w, { convo: null, fight: null });
  p.career.at = null;
  until(w, dayOf(minuteOf(w)) * DAY + DAY + hm(11), () => (serviceView(w, "emlak").groups ?? []).length > 0);
  p.done["semt:kadikoy"] = 1;
  p.money = 9000;
  p.rent.owed = 0;
  const es = w.npcs.find((n) => n.id === p.love.who)!,
    job = es.job;
  p.love.huzur = 20;
  assert.match(String(serviceAct(w, "emlak", "tasin:2:kadikoy", 0)), /bir yere gitmem/);
  p.love.huzur = 80;
  serviceAct(w, "emlak", "tasin:2:kadikoy", 0);
  move(w);
  assert.equal(es.area, "kadikoy");
  assert.equal(es.home, homeId(w));
  until(w, minuteOf(w) + 2 * DAY);
  assert.ok(!es.hidden || es.hidden !== "away" || !!es.job, "about their day again");
  until(w, dayOf(minuteOf(w)) * DAY + DAY + hm(11));
  p.money = 9000;
  p.rent.owed = 0;
  p.love.huzur = 80;
  if (w.place !== "kadikoy") gec(w, "kadikoy");
  assert.match(String(serviceAct(w, "emlak", "tasin:1:daramcik", 0)), /Satılmış Usta/);
  move(w);
  assert.equal(es.area, undefined);
  assert.deepEqual(es.job, job, "the old post by the old way");
});

test("every kind of life lives there for five days by its own routine, and the days can be let go by from there", () => {
  let slept = 0,
    lives = 0;
  for (let seed = 1; seed <= KINDS.length; seed += 2) {
    const { w, kind } = setUp(seed),
      p = w.player;
    stepMany(w, 60 * TPM);
    if (w.over) continue;
    Object.assign(w, { convo: null, fight: null, chase: null });
    p.career.at = null;
    if (p.held) Object.assign(p, { held: null, sleepUntil: 0 });
    p.done["semt:kadikoy"] = 1;
    p.rent.owed = 0;
    p.house.work = null;
    if (p.service.st === "gorevde" || p.service.st === "sevk") continue;
    until(w, minuteOf(w) + 5 * DAY, () => todOf(minuteOf(w)) === hm(11) && groups(w).length > 0);
    p.money += 9000;
    if (p.love.stage >= 4) p.love.huzur = 80;
    p.rent.owed = 0;
    serviceAct(w, "emlak", "tasin:1:kadikoy", 0);
    if (!p.tasin) continue;
    move(w, ["1", "1", "1"]);
    if (w.over || evSemti(w) !== "kadikoy") continue;
    lives++;
    if (w.place !== "kadikoy") gec(w, "kadikoy");
    if (p.held) continue;
    handOver(w, true);
    assert.ok(p.routine.on, kind);
    let nights = 0;
    for (let i = 0; i < 5 * 24 && !w.over; i++) {
      stepMany(w, 60 * TPM);
      if (p.career.at) momentAct(w, bestWay(w));
      // whoever is stopped in a back street at night answers for themselves: that is a page of its own, and no routine presses its buttons
      for (let k = 0; k < 80 && w.fight && !w.fight.done; k++) fightAct(w, "kac");
      if (w.fight) fightClose(w);
      if (p.sleepUntil && venueAt(p.x, p.y)?.id === homeId(w)) nights++;
      assert.ok(p.hunger < 99.5, `${kind} starves in Kadıköy`);
    }
    if (nights >= 18) slept++;
    const c = decodeSave(encodeSave(w));
    assert.equal(evSemti(c), "kadikoy");
    if (w.over || c.place !== "kadikoy") continue;
    Object.assign(c, { convo: null, fight: null });
    c.player.career.at = null;
    if (passWhy(c)) continue;
    const pass = beginPass(c, passTo(c, "hafta"));
    for (let i = 0; i < 7 * DAY && !c.over; i++) {
      stepMany(c, TPM);
      if (passMinute(c, pass).length || minuteOf(c) >= pass.to) break;
    }
    endPass(c);
  }
  assert.ok(lives >= 12, `${lives} lives moved`);
  assert.ok(slept >= lives - 2, `${slept} of ${lives} slept in their own bed`);
});

test("what the scenes say has every name in it, for every answer", () => {
  for (const [way, seed] of [["0", 11], ["1", 12], ["2", 13], ["0", 14], ["2", 15], ["1", 16]] as const) {
    const w = ready(seed);
    w.npcs.find((n) => n.id === "nuri")!.rel.player = 40;
    w.player.house.box = ["kitaplik", "lamba"];
    serviceAct(w, "emlak", "tasin:1:kadikoy", 0);
    until(w, w.player.tasin!.at - 2);
    atDoor(w);
    let n = 0;
    for (let i = 0; i < 600 && w.player.tasin; i++) {
      if (w.player.career.at?.k === "tasin") {
        const v = momentView(w)!;
        assert.ok(!/[{}]|undefined/.test(v.title + v.text + v.ways.map((q) => q.label).join()), v.text);
        assert.equal(v.ways.length, 3);
        assert.ok(!/[{}]|undefined/.test(momentAct(w, way)));
        n++;
      }
      stepMany(w, TPM);
    }
    assert.equal(n, 3);
  }
});
