import test from "node:test";
import assert from "node:assert/strict";
import type { World } from "../core/types.ts";
import { DAY, START_MIN, TPM, hm, minuteOf } from "../core/time.ts";
import { r2, tl } from "../core/money.ts";
import { createWorld } from "../sim/create.ts";
import { step, stepMany } from "../sim/engine.ts";
import { serviceAct, serviceView } from "../sim/services.ts";
import { ridesFree } from "../sim/people/npc.ts";
import { findTarget } from "../sim/player.ts";
import { SERVICES } from "../world/map.ts";
import { TRAM_FARE, TRAM_FINE, TRAM_LAP, TRAM_PASS, TRAM_STOPS, hasPass, nextRide, rideX, tramCar, tramMinute, tramMinutes, tramWait } from "../sim/street/tram.ts";

const setClock = (w: World, day: number, tod: number): void => {
  w.tick = (day * DAY + tod - START_MIN) * TPM;
};
const LAST = TRAM_STOPS.length - 1;

test("the car keeps a timetable: on the line, smooth, every stop both ways each lap, parked at night", () => {
  // seven stops from Martı to Selvili and back
  assert.ok(TRAM_LAP >= 60 && TRAM_LAP <= 75, `a lap of ${TRAM_LAP} minutes`);
  const day = 3 * DAY;
  let prev = tramCar(day + hm(6)).x;
  const called: Record<string, number> = {};
  for (let t = day + hm(6); t < day + DAY; t += 0.05) {
    const c = tramCar(t);
    assert.ok(c.x >= TRAM_STOPS[0].x && c.x <= TRAM_STOPS[LAST].x, `on the line at ${t}`);
    // never faster than about five tiles a game minute: three times a brisk walk
    assert.ok(Math.abs(c.x - prev) < 0.3, `no jump at ${t}`);
    if (c.stop >= 0) {
      assert.equal(c.x, TRAM_STOPS[c.stop].x, "standing at a stop means standing at it");
      if (t < day + hm(6) + TRAM_LAP) called[`${c.stop}:${c.dir}`] = 1;
    }
    prev = c.x;
  }
  // in one lap: every stop going east (but the far end), every stop going west (but Martı)
  for (let i = 0; i < LAST; i++) assert.ok(called[`${i}:1`], `stop ${i} eastbound`);
  for (let i = 1; i <= LAST; i++) assert.ok(called[`${i}:-1`], `stop ${i} westbound`);
  // the lap repeats
  for (let t = 0; t < TRAM_LAP * 4; t += 0.5) assert.deepEqual(tramCar(day + hm(7) + t), tramCar(day + hm(7) + t + TRAM_LAP));
  // from midnight to six it stands at Martı, taking nobody
  for (const tod of [hm(0, 1), hm(3), hm(5, 59)]) assert.deepEqual(tramCar(day + tod), { x: TRAM_STOPS[0].x, dir: 1, stop: -1 });
});

test("a ride is the next call at the stop going the right way, and it ends at the stop asked for", () => {
  const base = 10 * DAY + hm(9);
  for (let a = 0; a <= LAST; a++)
    for (let b = 0; b <= LAST; b++) {
      if (a === b) {
        assert.equal(nextRide(base, a, b), null);
        continue;
      }
      for (let k = 0; k < TRAM_LAP; k += 3) {
        const r = nextRide(base + k, a, b)!;
        assert.ok(r, `${a}→${b}`);
        assert.ok(r.m0 >= base + k && r.m0 - (base + k) < TRAM_LAP, "within a lap");
        assert.equal(tramCar(r.m0).stop, a);
        assert.equal(tramCar(r.m0).dir, Math.sign(TRAM_STOPS[b].x - TRAM_STOPS[a].x));
        assert.equal(tramCar(r.m1).stop, b);
        assert.equal(r.m1 - r.m0, tramMinutes(a, b), "every ride between two stops takes as long");
      }
    }
  assert.ok(tramMinutes(0, LAST) > tramMinutes(0, 1));
  // the last car of the night: nothing after it
  assert.equal(nextRide(10 * DAY + hm(23, 59), 0, LAST), null);
});

test("neighbours ride the tram: they board where the car stands, pay unless they are over 65, and step off at their stop", () => {
  const w = createWorld(41);
  const seen: Record<string, { board: number; off: number }> = {};
  const was: Record<string, string | null> = {};
  // the world is handed over already running: someone may be aboard from the first minute
  for (const n of w.npcs) was[n.id] = n.hidden;
  let boardings = 0,
    alightings = 0;
  const till0 = w.tills.tramvay ?? 0;
  let paid = 0;
  for (let i = 0; i < 2 * DAY * TPM; i++) {
    step(w);
    if (w.tick % TPM) continue;
    const m = minuteOf(w);
    for (const n of w.npcs) {
      const before = was[n.id] ?? null;
      if (n.hidden === "tramvay" && before !== "tramvay") {
        boardings++;
        const t = n.tram!;
        assert.ok(t && t.on, `${n.id} has a journey`);
        const c = tramCar(m);
        assert.equal(c.stop, t.a, `${n.id} boards where the car stands`);
        assert.ok(Math.abs(n.x - TRAM_STOPS[t.a].x) < 0.6 && Math.abs(n.y - 9.5) < 0.4, `${n.id} was at the stop`);
        (seen[n.id] ??= { board: 0, off: 0 }).board++;
        if (!ridesFree(n)) paid += TRAM_FARE;
      }
      if (before === "tramvay" && n.hidden !== "tramvay") {
        alightings++;
        (seen[n.id] ??= { board: 0, off: 0 }).off++;
        const c = tramCar(m);
        assert.ok(c.stop >= 0, `${n.id} gets off at a stop`);
        assert.ok(Math.abs(n.x - c.x) < 0.6 && Math.abs(n.y - tramWait(c.stop)[1]) < 0.4, `${n.id} steps out beside the car`);
      }
      was[n.id] = n.hidden;
    }
  }
  assert.ok(boardings >= 15 && Object.keys(seen).length >= 8, `the tram carries people (${boardings} boardings in two days, ${Object.keys(seen).length} riders)`);
  assert.ok(alightings >= boardings - 3, "and lets them off again");
  assert.equal(r2((w.tills.tramvay ?? 0) - till0), r2(paid), "fares go to the tram's till");
  // nobody is left aboard overnight
  setClock(w, Math.floor(minuteOf(w) / DAY) + 1, hm(2));
  stepMany(w, 30 * TPM);
  assert.ok(!w.npcs.some((n) => n.hidden === "tramvay"));
});

test("the player waits for the car, rides it, and a pass makes thirty days of rides free", () => {
  const w = createWorld(42);
  const p = w.player;
  setClock(w, 5, hm(10));
  [p.x, p.y] = tramWait(1);
  p.money = 100;
  // the pass
  const v = serviceView(w, "tramvay");
  assert.ok(v.groups.some((g) => g.title === "Abonman"));
  assert.match(serviceAct(w, "tramvay", "abonman", 0), /dolduruldu/);
  assert.equal(p.money, 100 - TRAM_PASS);
  assert.ok(hasPass(w, minuteOf(w)));
  assert.match(serviceAct(w, "tramvay", "abonman", 0), /zaten/);
  assert.ok(!serviceView(w, "tramvay").groups.some((g) => g.title === "Abonman"), "no second pass offered");
  const money = p.money;
  assert.match(serviceAct(w, "tramvay", "git3", 0), /Abonmanını okuttun/);
  assert.equal(p.money, money, "a pass-holder pays nothing");
  const r = p.ride!;
  if (r.m0 > minuteOf(w)) assert.equal(rideX(w), null, "waiting on the pavement");
  stepMany(w, (r.m1 - minuteOf(w) + 1) * TPM);
  assert.equal(p.held, null);
  assert.deepEqual([p.x, p.y], tramWait(3));
  // thirty days on, it has run out
  setClock(w, 5 + 31, hm(10));
  assert.ok(!hasPass(w, minuteOf(w)));
  assert.match(serviceAct(w, "tramvay", "git1", 0), /Bileti bastın/);
  assert.equal(p.money, r2(money - TRAM_FARE));
});

test("riding without a ticket: most get away with it, some meet the inspector, pay a fine and are put off early", () => {
  let caught = 0,
    free = 0;
  for (let s = 0; s < 40; s++) {
    const w = createWorld(500 + s);
    const p = w.player;
    setClock(w, 6, hm(11));
    [p.x, p.y] = tramWait(0);
    p.money = 80;
    assert.match(serviceAct(w, "tramvay", `kacak${LAST}`, 0), /bilet basmayacaksın/);
    assert.equal(p.money, 80, "nothing paid at the door");
    assert.ok(p.ride!.sneak);
    stepMany(w, (p.ride!.m1 - minuteOf(w) + 2) * TPM);
    assert.equal(p.held, null, "off the car");
    if (p.done.tramFine) {
      caught++;
      assert.equal(p.money, 80 - TRAM_FINE);
      assert.deepEqual([p.x, p.y], tramWait(1), "put off at the first stop after Martı");
    } else {
      free++;
      assert.equal(p.money, 80);
      assert.deepEqual([p.x, p.y], tramWait(LAST));
    }
  }
  assert.ok(caught >= 2 && caught <= 15, `about one in six is caught (${caught}/40)`);
  assert.ok(free > caught);
  // a pass-holder is not offered the back door, and the line is shut at night
  const w = createWorld(7);
  setClock(w, 6, hm(2));
  [w.player.x, w.player.y] = tramWait(2);
  assert.match(serviceAct(w, "tramvay", "kacak0", 0), /çalışmıyor/);
});

test("at a tram stop the stop's prompt wins over a neighbour walking past", () => {
  const w = createWorld(43);
  const stop = SERVICES.find((s) => s.id === "tramvay")!;
  w.player.x = stop.x;
  w.player.y = stop.y;
  const n = w.npcs.find((q) => !q.hidden)!;
  n.x = stop.x + 0.25;
  n.y = stop.y + 0.15;
  n.path = [1, 2, 3];
  n.pi = 0;
  assert.equal(findTarget(w)?.id, "tramvay", "standing on the stop");
  w.player.x = stop.x + 1.0;
  assert.equal(findTarget(w)?.kind, "npc", "a step away, the passer-by can still be hailed");
});

test("the same free fare at 65 applies on the player's ticket, including a child carrying on the game", () => {
  for (const age of [64, 65, 71]) {
    const w = createWorld(9), p = w.player;
    setClock(w, 6, hm(11));
    [p.x, p.y] = tramWait(0);
    if (age === 71) p.bio.born = minuteOf(w) - age * 365 * DAY;
    else p.bio.age = age;
    p.money = 0;
    const actions = serviceView(w, "tramvay").groups.flatMap((g) => g.actions);
    assert.equal(!!actions.find((a) => a.id === "git6")!.off, age < 65);
    assert.equal(actions.some((a) => a.id === "abonman" || a.id.startsWith("kacak")), age < 65);
    if (age >= 65) {
      p.money = TRAM_PASS;
      serviceAct(w, "tramvay", "abonman", 0);
      assert.equal(p.money, TRAM_PASS);
      assert.ok(!hasPass(w, minuteOf(w)));
    }
    serviceAct(w, "tramvay", "git6", 0);
    assert.equal(!!p.ride, age >= 65);
    assert.equal(p.money, age >= 65 ? TRAM_PASS : 0);
  }
});

test("only destinations the last car can still reach are offered", () => {
  const w = createWorld(9), p = w.player;
  setClock(w, 6, hm(23));
  [p.x, p.y] = tramWait(0);
  p.money = 20;
  const actions = serviceView(w, "tramvay").groups.flatMap((g) => g.actions);
  for (const way of ["git", "kacak"]) {
    assert.ok(!actions.find((a) => a.id === way + "5")!.off);
    assert.equal(actions.find((a) => a.id === way + "6")!.off, "sefer yok");
    assert.match(serviceAct(w, "tramvay", way + "6", 0), /Son sefer/);
    assert.ok(!p.ride);
    assert.equal(p.money, 20);
  }
});

test("the inspector collects only the change in one's pocket when the bank is in the red", () => {
  const w = createWorld(9), p = w.player;
  setClock(w, 6, hm(11));
  [p.x, p.y] = tramWait(0);
  p.money = 2;
  p.fin.bank = -340;
  serviceAct(w, "tramvay", "kacak6", 0);
  w.rng = 7;
  tramMinute(w, p.ride!.m0 + 1);
  assert.equal(p.done.tramFine, 1);
  assert.deepEqual([p.money, p.fin.bank], [0, -340]);
  assert.ok(w.toast?.text.includes(tl(2)));
});

test("a ride along the line of another quarter ends in that quarter", async () => {
  const { semtiGetir, SEMTLER } = await import("../world/areas/index.ts"), { gec } = await import("../sim/gecis.ts"), { duraklar } = await import("../sim/street/tram.ts");
  let hat = 0;
  for (const s of SEMTLER) {
    if (!s.getir) continue;
    await semtiGetir(s.id);
    const w = createWorld(3), p = w.player;
    setClock(w, 6, hm(11));
    p.done[`semt:${s.id}`] = 1;
    gec(w, s.id);
    p.money = 200;
    if (duraklar().length < 2) continue;
    const son = duraklar().length - 1;
    if (!serviceView(w, "tramvay").groups.some((g) => g.actions.some((a) => a.id === `git${son}` && !a.off))) continue;
    [p.x, p.y] = tramWait(0);
    serviceAct(w, "tramvay", `git${son}`, 0);
    if (p.held !== "tramvay") continue;
    hat++;
    stepMany(w, (p.ride!.m1 - minuteOf(w) + 2) * TPM);
    assert.deepEqual([w.place, p.held, p.x, p.y], [s.id, null, ...tramWait(son)], s.id);
  }
  assert.ok(hat >= 2, `${hat} quarters have a line of their own`);
});
