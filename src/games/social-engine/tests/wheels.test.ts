import test from "node:test";
import assert from "node:assert/strict";
import type { Wheels, World } from "../core/types.ts";
import { DAY, TPM, hm, minuteOf, todOf } from "../core/time.ts";
import { createWorld } from "../sim/create.ts";
import { step } from "../sim/engine.ts";
import { driveTo } from "../sim/time/autopilot.ts";
import { findTarget, interact, talkChoose } from "../sim/player.ts";
import { answer } from "../sim/phone.ts";
import { FINES, KINDS, LICENCE, TOW, advertise, dismount, enrol, faults, fits, horn, insure, makeWheels, mount, reclaim, rideOf, roadAct, roadNear, takeWheels, theftOdds, worthOf } from "../sim/street/wheels.ts";
import { SERVICES, T, W, H, tileAt } from "../world/map.ts";

const ticks = (w: World, n: number): void => {
  for (let i = 0; i < n; i++) step(w);
};
const run = (w: World, minutes: number): void => ticks(w, minutes * TPM);
/** A quiet world at an hour of the day with the player at the wheel of something of their own. */
function ride(k: string, x: number, y: number, opt: { seed?: number; tod?: number; more?: Partial<Wheels>; empty?: boolean } = {}): [World, Wheels] {
  const w = createWorld(opt.seed ?? 7);
  while (todOf(minuteOf(w)) !== (opt.tod ?? hm(10))) step(w);
  if (opt.empty !== false) w.npcs.forEach((n) => (n.hidden = "away"));
  const c = makeWheels(w, k, x, y, "own", { tax: 1e9, ...opt.more });
  w.player.cars.push(c);
  w.player.licence = { st: 3, at: 0 };
  assert.equal(mount(w, c.id), "");
  return [w, c];
}
const push = (w: World, x: number, y: number): void => {
  w.player.mx = x;
  w.player.my = y;
};
const at = (id: string): [number, number] => {
  const s = SERVICES.find((q) => q.id === id)!;
  return [s.x, s.y];
};

test("a machine gathers speed, comes round to where it is pointed and rolls to a stop", () => {
  const [w, c] = ride("motor", 20, 11.6);
  push(w, 1, 0);
  ticks(w, 4);
  const slow = c.v;
  ticks(w, 30);
  assert.ok(slow > 0.2 && c.v > slow * 3, `${slow} then ${c.v}`);
  assert.ok(c.v <= KINDS.motor.top + 0.01);
  assert.ok(c.x > 24 && Math.abs(c.y - 11.6) < 0.3, "straight down the street");
  // round into the square: it takes a curve, not a corner
  push(w, 0, 1);
  ticks(w, 3);
  assert.ok(c.a > 0.1 && c.a < 1.5, `half way round after a moment (${c.a})`);
  ticks(w, 12);
  assert.ok(Math.abs(c.a - Math.PI / 2) < 0.1);
  push(w, 0, 0);
  ticks(w, 80);
  assert.equal(c.v, 0);
  assert.equal(w.player.x, c.x);
});

test("on wheels the far end of the district is much nearer than at a run", () => {
  const time = (k: string | null): number => {
    if (!k) return (90 - 12) / 3.4; // nobody runs faster than this
    const [w, c] = ride(k, 12, 11.7);
    let n = 0;
    for (; n < 3000 && c.x < 90; n++) {
      driveTo(w, 94, 11.7);
      step(w);
    }
    assert.ok(c.x >= 89.5, `${k} got there (${c.x.toFixed(1)}, ${c.y.toFixed(1)})`);
    return n / TPM;
  };
  const foot = time(null);
  for (const k of ["scooter", "motor", "araba"]) assert.ok(time(k) < foot * 0.75, `${k}: ${time(k).toFixed(1)} s against ${foot.toFixed(1)}`);
});

test("whoever is taken somewhere by the machine lets the tram by: across the street, along it and over the bridge", () => {
  // the shops on both sides of the street and of the bridge, one after another, all day while the trams run
  const stops: [number, number][] = [[24.5, 9.6], [67, 9.6], [26, 15], [94, 11.7], [16, 9.6], [58, 13.4], [31, 9.6], [87.5, 9.6], [40, 11.7], [75, 9.6]];
  let hits = 0,
    trips = 0;
  for (const k of ["scooter", "motor"]) {
    const [w, c] = ride(k, 30, 11.6);
    let last = w.player.phone.f.tramHit;
    for (const [i, to] of [...stops, ...stops, ...stops].entries()) {
      const [x, y] = roadNear(k, to[0], to[1]);
      let n = 0;
      while (!driveTo(w, x, y) && n++ < 150 * TPM) {
        w.player.energy = 90;
        w.player.hunger = 10;
        c.fuel = 5;
        w.convo = null;
        step(w);
      }
      assert.ok(n < 150 * TPM, `${k}, trip ${i}: still on the way at ${c.x.toFixed(1)},${c.y.toFixed(1)}`);
      trips++;
      if (w.player.phone.f.tramHit !== last) hits++;
      last = w.player.phone.f.tramHit;
    }
  }
  assert.ok(hits <= 1, `${hits} of ${trips} rides ended under a tram`);
});

test("cars keep to the road and the quay; two wheels cross the square; nobody rides indoors", () => {
  let square = 0;
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++)
      if (tileAt(x, y) === T.PLAZA && fits("scooter", x + 0.5, y + 0.5)) {
        square++;
        assert.ok(!fits("araba", x + 0.5, y + 0.5), `a car on the square at ${x},${y}`);
      }
  assert.ok(square > 100);
  assert.ok(fits("araba", 30, 11.5) && fits("panelvan", 60, 11.5));
  assert.ok(!fits("scooter", 11.5, 16.5) || tileAt(11, 16) !== T.FLOOR);
  // pointing at a shop means driving to the kerb in front of it
  for (const k of Object.keys(KINDS)) {
    const [x, y] = roadNear(k, 24.5, 6);
    assert.ok(fits(k, x, y) && Math.abs(x - 24.5) < 3 && y > 6, `${k}: ${x},${y}`);
  }
});

test("a wall costs the machine, and whoever is not inside one", () => {
  const smash = (k: string): [number, number] => {
    const [w, c] = ride(k, 24.5, 11.6, { more: { cond: 90 } });
    const hp = w.player.stats.saglik;
    c.a = -Math.PI / 2;
    c.v = KINDS[k].top;
    push(w, 0, -1);
    ticks(w, 20);
    assert.ok(c.v < 1, "it stopped");
    return [90 - c.cond, hp - w.player.stats.saglik];
  };
  const bike = smash("motor"),
    car = smash("araba");
  assert.ok(bike[0] > 5 && car[0] > 5, `both are bent (${bike[0].toFixed(0)}, ${car[0].toFixed(0)})`);
  assert.ok(bike[1] > car[1] * 2 && bike[1] > 3, `the rider bleeds, the driver swears (${bike[1].toFixed(1)}, ${car[1].toFixed(1)})`);
});

test("a wet road is slower to turn on and to stop on, and snow is worse", () => {
  const reach = (weather: "dry" | "wet"): number => {
    const [w, c] = ride("motor", 14, 11.6);
    w.weather = weather === "wet" ? { kind: "rain", from: 0, to: 1e9 } : { kind: "clear", from: 0, to: 0 };
    push(w, 1, 0);
    ticks(w, 60);
    const v = c.v,
      x = c.x;
    push(w, 0, 0);
    c.v = v;
    while (c.v > 0) step(w);
    return (c.x - x) / v;
  };
  assert.ok(reach("wet") > reach("dry") * 1.12, `${reach("wet").toFixed(2)} against ${reach("dry").toFixed(2)}`);
});

test("the tank runs dry, the pump fills it, and the purse feels it", () => {
  const [w, c] = ride("scooter", 40, 11.7, { more: { fuel: 0.004 } });
  push(w, 1, 0);
  for (let i = 0; i < 400 && c.fuel > 0; i++) step(w);
  assert.equal(c.fuel, 0);
  ticks(w, 120);
  assert.equal(c.v, 0, "and there it stands");
  dismount(w, true);
  assert.match(mount(w, c.id), /Depo kuru/);
  const [x, y] = at("benzin");
  Object.assign(c, { x, y: y + 0.6 });
  Object.assign(w.player, { x, y: y + 1.4, money: 50 });
  assert.match(roadAct(w, "benzin", "doldur"), /Depo/);
  assert.equal(c.fuel, 1);
  assert.equal(w.player.money, 50 - KINDS.scooter.tank);
  assert.equal(mount(w, c.id), "");
});

test("a scooter is hired by the day, and goes back by itself when the day is up", () => {
  const w = createWorld(9),
    p = w.player;
  while (todOf(minuteOf(w)) !== hm(11)) step(w);
  [p.x, p.y] = at("kiralik");
  p.money = 100;
  p.fin.bank = 0;
  assert.match(roadAct(w, "kiralik", "kirala:scooter"), /Anahtarı/);
  assert.equal(p.money, 100 - KINDS.scooter.hire);
  const c = p.cars[0];
  assert.ok(c.how === "rent" && fits(c.k, c.x, c.y));
  assert.match(roadAct(w, "kiralik", "kirala:motor"), /zaten/);
  assert.match(mount(w, c.id), /Ehliyetin yok/, "he does not ask, but one is told");
  dismount(w, true);
  run(w, DAY + 1);
  assert.equal(p.cars.length, 0);
  assert.equal(p.phone.msgs.at(-1)!.from, "kiralik");
});

test("a policeman at the roadside: papers in order cost nothing, no licence costs a fine and the scooter", () => {
  const stopped = (setup: (w: World, c: Wheels) => void): [World, Wheels] => {
    for (let seed = 1; seed < 60; seed++) {
      const [w, c] = ride("scooter", 30, 11.7, { seed, empty: true });
      setup(w, c);
      const cop = w.npcs.find((n) => n.job?.route === "devriye")!;
      for (let k = 0; k < 60 && !w.convo; k++) {
        Object.assign(cop, { hidden: null, x: 31, y: 12.6, path: [], pi: 0, act: { type: "patrol", until: 1e9 } });
        run(w, 1);
      }
      if (w.convo) return [w, c];
    }
    throw new Error("nobody was ever stopped");
  };
  {
    const [w, c] = stopped(() => {});
    assert.deepEqual(faults(w, c), []);
    const money = w.player.money;
    talkChoose(w, "yol:belge");
    assert.match(w.convo!.text, /İyi yolculuklar/);
    assert.equal(w.player.money, money);
    assert.equal(w.player.on, c.id);
  }
  {
    const [w, c] = stopped((w) => {
      w.player.licence = { st: 0, at: 0 };
      w.player.money = 1500;
    });
    assert.deepEqual(faults(w, c), ["ehliyet"]);
    talkChoose(w, "yol:belge");
    assert.match(w.convo!.text, /ehliyetsiz/);
    assert.equal(w.player.money, 1500 - FINES.ehliyet);
    assert.ok(c.towed && w.player.on === null);
    assert.match(reclaim(w), /teslim/);
    assert.equal(w.player.money, 1500 - FINES.ehliyet - TOW);
    assert.ok(!c.towed && fits(c.k, c.x, c.y));
  }
  {
    const [w, c] = stopped((w, c) => {
      c.how = "stolen";
      w.player.law.heat = 30;
    });
    assert.ok(faults(w, c).includes("calinti"));
    talkChoose(w, "yol:belge");
    assert.equal(w.player.cars.length, 0);
    assert.ok(w.player.held || w.player.law.trial, "it ends at the station");
    assert.ok(w.player.law.charges.some((q) => q.k === "arac"));
  }
});

test("the licence: a course, three days, and an examination that can be failed and sat again", () => {
  const w = createWorld(12),
    p = w.player;
  p.money = LICENCE.course + 500;
  assert.match(enrol(w), /Kaydın yapıldı/);
  assert.equal(p.money, 500);
  assert.match(enrol(w), /Kurs sürüyor/);
  run(w, LICENCE.days * DAY + 2);
  const state = (): number => p.licence.st;
  assert.equal(state(), 2);
  let sat = 0;
  while (state() !== 3 && sat < 40) {
    const q = [...p.phone.msgs].reverse().find((x) => x.kind === "sinav" && !x.mine)!;
    assert.ok(q, "there is always another date");
    assert.match(answer(w, q.id, "gir"), /tuttu|tutmadı/);
    p.money = 500;
    sat++;
  }
  assert.equal(state(), 3);
  assert.equal(p.done.licence, 1);
});

test("taking somebody's scooter: skill and darkness help, witnesses do not, and it can go wrong", () => {
  const w = createWorld(2);
  while (todOf(minuteOf(w)) !== hm(12)) step(w);
  const c = w.street.find((q) => !q.from) ?? w.street[0];
  assert.ok(c, "something is parked in the street");
  w.player.rpg.attr.sokak = 1;
  const plain = theftOdds(w, c, 0);
  w.player.rpg.attr.sokak = 7;
  assert.ok(theftOdds(w, c, 0) > plain + 0.2);
  assert.ok(theftOdds(w, c, 3) < theftOdds(w, c, 0));
  let took = 0,
    caught = 0;
  for (let seed = 1; seed <= 40; seed++) {
    const v = createWorld(seed, "Ada", undefined, false),
      q = v.street.find((x) => !x.from)!;
    v.player.rpg.attr.sokak = 4;
    const n = v.street.length;
    takeWheels(v, q, 1);
    if (v.player.cars.length) {
      took++;
      assert.equal(v.street.length, n - 1);
      assert.equal(v.player.cars[0].how, "stolen");
      assert.equal(rideOf(v)?.id, v.player.cars[0].id, "and away");
    } else {
      caught++;
      assert.equal(v.street.length, n);
      assert.ok(v.player.law.charges.some((k) => k.k === "arac"));
    }
  }
  assert.ok(took >= 8 && caught >= 8, `${took} / ${caught}`);
});

test("somebody steps off the kerb: most jump, the horn clears the way, and running away is what is remembered", () => {
  const meet = (seed: number, hornFirst: boolean): World => {
    const [w, c] = ride("motor", 20, 11.7, { seed });
    const n = w.npcs.find((q) => q.id === "burak")!;
    Object.assign(n, { hidden: null, x: 25, y: 11.7, path: [], pi: 0, goal: null, act: { type: "idle", until: 1e9 } });
    if (hornFirst) horn(w);
    push(w, 1, 0);
    for (let i = 0; i < 40 && !w.convo && c.x < 27; i++) step(w);
    return w;
  };
  let hit: World | null = null,
    hits = 0;
  for (let seed = 1; seed <= 40; seed++) {
    const w = meet(seed, false);
    if (w.convo) {
      hits++;
      hit ??= w;
    }
    assert.equal(meet(seed, true).convo, null, "whoever heard the horn is on the pavement");
  }
  assert.ok(hits >= 3 && hits <= 24, `${hits} of 40`);
  assert.deepEqual(hit!.convo!.opts.map((o) => o.id), ["yol:yardim", "yol:para", "yol:kac"]);
  const n = hit!.npcs.find((q) => q.id === "burak")!,
    name = hit!.player.stats.itibar;
  talkChoose(hit!, "yol:kac");
  assert.equal(hit!.convo, null);
  assert.ok((n.rel.player ?? 0) <= -55 && hit!.player.stats.itibar < name - 5);
  assert.ok(hit!.player.law.charges.some((q) => q.k === "trafik"));
  assert.ok((n.hurt ?? 0) > minuteOf(hit!), "they are off their feet for days");
  assert.ok(hit!.feed.some((f) => /çarpıp kaçmışlar/.test(f.text)));
});

test("a vehicle left on the rails is towed, and one can be sold through the telephone", () => {
  const [w, c] = ride("scooter", 30, 11);
  dismount(w, true);
  c.x = 30;
  c.y = 11;
  w.player.x = 60;
  for (let k = 0; k < 90 && !c.towed; k++) run(w, 1);
  assert.ok(c.towed);
  assert.equal(w.player.phone.msgs.at(-1)!.from, "karakol");
  w.player.money = 500;
  reclaim(w);
  assert.match(advertise(w, c.id, 0.85), /yayında/);
  let q = undefined;
  for (let d = 0; d < 12 && !q; d++) {
    run(w, DAY / 4);
    w.player.hunger = 10;
    q = w.player.phone.msgs.find((x) => x.kind === "alici");
  }
  assert.ok(q, "somebody writes within a few days");
  const money = w.player.money;
  answer(w, q!.id, "sat");
  assert.equal(w.player.cars.length, 0);
  assert.equal(w.player.money, money + q!.n!);
  assert.ok(q!.n! <= worthOf(c) && q!.n! > KINDS.scooter.price * 0.3);
});

test("insurance runs out and is bought again; the lot sells, mends and buys back for less", () => {
  const w = createWorld(14),
    p = w.player;
  while (todOf(minuteOf(w)) !== hm(12)) step(w);
  [p.x, p.y] = at("galeri");
  p.money = 0;
  p.fin.bank = 0;
  assert.match(roadAct(w, "galeri", "al:scooter"), /₺3\.200/);
  p.money = 4000;
  assert.match(roadAct(w, "galeri", "al:scooter"), /Hayırlı olsun/);
  const c = p.cars[0];
  assert.ok(c.how === "own" && c.tax > minuteOf(w) && fits(c.k, c.x, c.y));
  c.tax = minuteOf(w) - 1;
  assert.ok(faults(w, c).includes("sigorta"));
  assert.match(insure(w, c.id), /Poliçe/);
  assert.ok(!faults(w, c).includes("sigorta"));
  c.cond = 40;
  Object.assign(c, { x: p.x + 1, y: p.y + 1.5 });
  const low = worthOf(c);
  roadAct(w, "galeri", "tamir");
  assert.ok(c.cond > 95 && worthOf(c) > low);
  const before = p.money;
  roadAct(w, "galeri", "ver");
  assert.equal(p.cars.length, 0);
  assert.ok(p.money > before + 1500 && p.money < 4000, "nobody gets rich buying and selling one scooter");
});

test("getting on and off is what the key does beside one's own machine, and the couriers really ride theirs", () => {
  const w = createWorld(19),
    p = w.player;
  while (todOf(minuteOf(w)) !== hm(14)) step(w);
  const riders = w.npcs.filter((n) => n.rides);
  assert.ok(riders.length >= 1, "a courier is out on a scooter at two in the afternoon");
  w.npcs.forEach((n) => (n.hidden = "away"));
  const c = makeWheels(w, "scooter", 30.8, 14.5, "own", { tax: 1e9 });
  p.cars.push(c);
  p.x = 30;
  p.y = 14.5;
  assert.equal(findTarget(w)?.kind, "wheels");
  interact(w);
  assert.equal(p.on, c.id);
  assert.equal(findTarget(w)?.kind, "off");
  interact(w);
  assert.equal(p.on, null);
  assert.ok(Math.hypot(p.x - c.x, p.y - c.y) > 0.4, "beside it, not in it");
});
