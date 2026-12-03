import test from "node:test";
import assert from "node:assert/strict";
import type { World } from "../core/types.ts";
import { DAY, START_MIN, TPM, hm, minuteOf, todOf } from "../core/time.ts";
import { hashStr } from "../core/rng.ts";
import { createWorld, SAVE_VERSION } from "../sim/create.ts";
import { stepMany } from "../sim/engine.ts";
import { decodeSave } from "../sim/save.ts";
import { findPath } from "../sim/path.ts";
import { walkTo } from "../sim/autopilot.ts";
import { findTarget } from "../sim/player.ts";
import { serviceAct, serviceView } from "../sim/services.ts";
import { PROPS, SPOTS, BUILDINGS, CANAL, H, ROUTES, SERVICES, STROLL, T, W, areaName, isGround, isOpen, tileAt, venueAt } from "../world/map.ts";
import { PEOPLE } from "../world/people.ts";
import { TRAM_FARE, TRAM_LAP, TRAM_STOPS, rideX, shuttleX, tramCar, tramMinutes, tramStopAt, tramWait } from "../sim/tram.ts";
import { r2 } from "../core/money.ts";
import { isWinter, seasonOf } from "../core/season.ts";

test("Değirmenaltı lies across a canal, joined to the square by two bridges and nothing else", () => {
  assert.equal(W, 120, "the old slice, Değirmenaltı, and Selvili past the mosque");
  let bridges = 0;
  for (let y = 0; y < H; y++)
    for (let x = CANAL[0]; x < CANAL[1]; x++) {
      const t = tileAt(x, y);
      assert.ok(t === T.SEA || t === T.BRIDGE, `canal cell ${x},${y}`);
      if (t === T.BRIDGE) {
        bridges++;
        assert.ok(isGround(x, y));
      }
    }
  assert.equal(bridges, 9, "a road bridge two tiles wide and a footbridge one tile wide");
  // from the statue to the mosque court: the way exists and goes over a bridge
  const path = findPath(20, 16, 77.5, 21.5);
  assert.ok(path.length > 0, "the far bank can be reached on foot");
  let crossed = false;
  for (let i = 0; i < path.length; i += 2) if (tileAt(Math.floor(path[i]), Math.floor(path[i + 1])) === T.BRIDGE) crossed = true;
  assert.ok(crossed, "and only by bridge");
  assert.equal(areaName(46.5, 10.5), "Çarşı Köprüsü");
  assert.equal(areaName(46.5, 25.5), "Rıhtım Köprüsü");
  assert.equal(areaName(64.5, 18.5), "Değirmen Parkı");
  assert.equal(areaName(60.5, 10.5), "Değirmen Caddesi");
  assert.equal(areaName(55.5, 21.5), "Karakol Meydanı");
  assert.equal(areaName(77.5, 22.5), "Cami Avlusu");
  assert.equal(areaName(20.5, 16.5), "İskele Meydanı", "the old square keeps its names");
});

test("every new building stands on solid ground, every counter can be stood at, every route is walkable", () => {
  for (const b of BUILDINGS.filter((q) => q.x0 >= 48 && !q.venue)) {
    for (let y = b.y0; y < b.y1; y++) for (let x = b.x0; x < b.x1; x++) assert.equal(tileAt(x, y), T.SOLID, `${b.id} at ${x},${y}`);
    if (b.res) assert.ok(isOpen(b.res[0], b.res[1]), `${b.id} street door is clear`);
  }
  for (const s of SERVICES) {
    assert.ok(isOpen(Math.floor(s.x), Math.floor(s.y)), `${s.id} has room to stand`);
    assert.ok(findPath(20, 16, s.x, s.y).length > 0, `${s.id} can be reached`);
  }
  for (const [x, y] of [...STROLL, ...ROUTES.devriye]) assert.ok(isOpen(x, y) && findPath(20, 16, x + 0.5, y + 0.5).length > 0, `${x},${y}`);
  for (const p of PEOPLE) assert.ok(BUILDINGS.find((b) => b.id === p.home)?.res, `${p.id} has a door to come home to`);
});

test("the player can walk over the bridge and use the counters on the far bank", () => {
  const w = createWorld(5);
  stepMany(w, 3 * 60 * TPM);
  for (const id of ["karakol", "ibadet", "gece"]) {
    const s = SERVICES.find((q) => q.id === id)!;
    assert.ok(walkTo(w, s.x, s.y, 9000), `walk to ${id}`);
    const t = findTarget(w);
    assert.equal(t?.kind, "svc");
    assert.equal(t?.id, id);
    assert.ok(serviceView(w, id).title.length > 3);
  }
  assert.ok(w.player.x > 48, "standing in Değirmenaltı");
  const station = serviceView(w, "karakol");
  assert.equal(station.title, "Daramcık Polis Merkezi");
  assert.match(serviceAct(w, "karakol", "teslim", 0), /gerektiren bir durum yok/);
  w.player.money = 100;
  assert.match(serviceAct(w, "karakol", "belge", 0), /YOKTUR/);
  assert.equal(w.player.money, 85);
  w.player.law.heat = 50;
  w.player.law.charges = [{ k: "darp", m: 0, proof: 0.8 }];
  assert.match(serviceAct(w, "karakol", "teslim", 0), /kendi ayağınla/);
  assert.ok(w.player.held, "taken in at the desk");
});

test("the police walk their beat on both banks, and neighbours cross the bridge too", () => {
  const w = createWorld(12);
  const seen: Record<string, { west: number; east: number }> = {};
  const visitors = new Set<string>();
  for (let minute = 0; minute < 3 * DAY; minute += 5) {
    stepMany(w, 5 * TPM);
    for (const n of w.npcs) {
      if (n.hidden !== null) continue;
      if (n.job?.route === "devriye" && n.act.type === "patrol") {
        const s = (seen[n.id] ??= { west: 0, east: 0 });
        if (n.x < CANAL[0]) s.west++;
        else if (n.x >= CANAL[1]) s.east++;
      } else if (n.x >= CANAL[1] && !["kenan", "derya", "cemil", "yildiz"].includes(n.id)) visitors.add(n.id);
    }
  }
  assert.deepEqual(Object.keys(seen).sort(), ["derya", "kenan"]);
  for (const id in seen) assert.ok(seen[id].west >= 10 && seen[id].east >= 10, `${id} patrols both banks (${JSON.stringify(seen[id])})`);
  assert.ok(visitors.size >= 6, `people from the old quarter come over (${visitors.size})`);
  assert.ok(todOf(minuteOf(w)) >= 0 && hm(1) > 0);
});

test("a save from before Değirmenaltı gains its four residents and keeps everyone else", () => {
  const w = createWorld(5);
  stepMany(w, 2 * 60 * TPM);
  const old = JSON.parse(JSON.stringify(w)) as World;
  old.v = 7;
  // version 7 knew neither Değirmenaltı nor Selvili: their people were not in it
  const later = new Set(["kenan", "derya", "cemil", "yildiz", ...PEOPLE.slice(34).map((p) => p.id)]);
  old.npcs = old.npcs.filter((n) => !later.has(n.id));
  assert.equal(old.npcs.length, 30);
  const body = JSON.stringify(old);
  const back = decodeSave(JSON.stringify({ game: "social-engine", v: 7, sum: hashStr(body), body }));
  assert.equal(back.v, SAVE_VERSION);
  assert.equal(back.npcs.length, PEOPLE.length);
  assert.deepEqual(back.npcs.slice(0, 30).map((n) => [n.id, n.x, n.y]), old.npcs.map((n) => [n.id, n.x, n.y]));
  // and the world goes on: the newcomers wake up and go about their day
  stepMany(back, DAY * TPM);
  assert.ok(back.npcs.filter((n) => later.has(n.id)).every((n) => Number.isFinite(n.x) && Number.isFinite(n.y)));
});

test("the tram is a paid ride from stop to stop: every stop can be stood at, the fare is charged, the hours are kept", () => {
  const stops = SERVICES.filter((s) => s.id === "tramvay");
  assert.equal(stops.length, TRAM_STOPS.length);
  for (let i = 0; i < TRAM_STOPS.length; i++) {
    const [x, y] = tramWait(i);
    assert.ok(isOpen(Math.floor(x), Math.floor(y)), `the pavement at the ${TRAM_STOPS[i].name} stop is clear`);
    assert.ok(stops.some((s) => s.x === x && s.y === y), "and that is where the stop is offered");
    assert.equal(tramStopAt(x), i);
    assert.ok(findPath(20, 16, x, y).length > 0, "and it can be walked to from the square");
  }
  const w: World = createWorld(7);
  const p = w.player;
  [p.x, p.y] = tramWait(0);
  p.money = 10;
  const view = serviceView(w, "tramvay");
  assert.match(view.title, /Martı/);
  assert.equal(view.groups[0].actions.length, TRAM_STOPS.length - 1, "every stop but this one");
  assert.match(serviceAct(w, "tramvay", "git0", 0), /Zaten/);
  assert.match(serviceAct(w, "tramvay", "git9", 0), /durak yok/);
  assert.match(serviceAct(w, "tramvay", "git4", 0), /Sonraki durak: Cami/);
  assert.equal(p.money, r2(10 - TRAM_FARE), "the fare is paid on boarding");
  // the car keeps its timetable: wait at the stop for it (never longer than one lap), then ride
  assert.equal(p.held, "tramvay");
  const ride = p.ride!;
  assert.ok(ride.m0 >= minuteOf(w) && ride.m0 - minuteOf(w) <= TRAM_LAP, "the car calls within one lap");
  assert.equal(ride.m1 - ride.m0, tramMinutes(0, 4));
  assert.match(serviceAct(w, "tramvay", "git1", 0), /hâlde değilsin/, "no second ticket mid-journey");
  if (ride.m0 > minuteOf(w)) assert.equal(rideX(w), null, "still on the pavement until the car comes");
  stepMany(w, (ride.m0 - minuteOf(w)) * TPM);
  assert.equal(tramCar(minuteOf(w)).stop, 0, "the car stands at the stop when the player boards");
  // the journey takes its time: aboard, out of reach, the car somewhere along the line
  stepMany(w, Math.floor((tramMinutes(0, 4) * TPM) / 2));
  const mid = rideX(w)!;
  assert.ok(mid > TRAM_STOPS[0].x + 5 && mid < TRAM_STOPS[4].x - 5, "half way there at half time");
  assert.equal(p.held, "tramvay");
  stepMany(w, tramMinutes(0, 4) * TPM);
  assert.equal(p.held, null, "and off at the other end");
  assert.equal(rideX(w), null);
  assert.equal(p.sleepUntil, 0);
  assert.match(w.toast!.text, /Cami durağında indin/);
  assert.deepEqual([p.x, p.y], tramWait(4));
  assert.equal(areaName(p.x, p.y), areaName(tramWait(4)[0], tramWait(4)[1]));
  // no money, no ride
  p.money = 1;
  assert.match(serviceAct(w, "tramvay", "git1", 0), /çıkışmıyor/);
  assert.deepEqual([p.x, p.y], tramWait(4));
  // and none after midnight: the game opens at seven, so run the clock round to one in the morning
  p.money = 10;
  stepMany(w, (DAY - todOf(minuteOf(w)) + hm(1)) * TPM);
  assert.ok(todOf(minuteOf(w)) < hm(6));
  const before = [p.x, p.y];
  assert.match(serviceAct(w, "tramvay", "git1", 0), /çalışmıyor|hâlde değilsin|yapılacak/);
  assert.deepEqual([p.x, p.y], before);
});

test("deep winter chills anyone who stays out in the street, and any roof warms them again; April does neither", () => {
  const spring: World = createWorld(11);
  spring.player.x = 20.5;
  spring.player.y = 16.5;
  stepMany(spring, 60 * TPM);
  assert.ok(!spring.player.cold, "nobody is cold in April");
  assert.ok(!isWinter(minuteOf(spring)));

  const w: World = createWorld(11);
  // noon on 15 January 2018: 272 days after the game's first day
  w.tick = (272 * DAY + hm(12) - START_MIN) * TPM;
  assert.ok(isWinter(minuteOf(w)));
  assert.deepEqual(seasonOf(1, 15), [0, 0, 1, 1], "no blossom, no autumn colour, bare trees, snow lying");
  assert.deepEqual(seasonOf(4, 18), [1, 0, 0, 0], "and on the first day of the game the Judas trees are out");
  const p = w.player;
  p.x = 20.5;
  p.y = 16.5;
  p.sleepUntil = 0;
  const e0 = p.energy,
    mood0 = p.stats.moral;
  let warned = false;
  for (let i = 0; i < 60 * TPM; i++) {
    stepMany(w, 1);
    p.x = 20.5;
    p.y = 16.5;
    if (w.toast && /üşüdün/.test(w.toast.text)) warned = true;
  }
  assert.ok((p.cold ?? 0) >= 45, "an hour in the square in January and you are chilled through");
  assert.ok(warned, "and told so");
  assert.ok(p.energy < e0 - 60 * 0.045, "the cold costs energy on top of the day's own");
  assert.ok(p.stats.moral < mood0);
  // into the tea house
  for (let i = 0; i < 20 * TPM; i++) {
    stepMany(w, 1);
    p.x = 5.5;
    p.y = 16.5;
  }
  assert.ok(venueAt(5.5, 16.5), "the tea house has a roof");
  assert.ok((p.cold ?? 0) < 20, "twenty minutes by the stove and you are warm");
});

test("in deep winter the benches and the tea terrace stand empty and the tea house fills; in April they are used", () => {
  const count = (w: World): { bench: number; terrace: number; inside: number } => {
    const tally = { bench: 0, terrace: 0, inside: 0 };
    // an afternoon and an evening, looked at every ten minutes
    for (let i = 0; i < 48; i++) {
      stepMany(w, 10 * TPM);
      for (const n of w.npcs) {
        if (n.hidden || n.pi < n.path.length) continue;
        const kind = n.act.spot ? SPOTS[n.act.spot]?.t : undefined;
        if (n.act.type === "sit" && kind === "bench") tally.bench++;
        if (n.act.type === "tea" && kind === "teaOut") tally.terrace++;
        if (n.act.type === "tea" && kind === "teaIn") tally.inside++;
      }
    }
    return tally;
  };
  const april: World = createWorld(21);
  stepMany(april, (hm(13) - todOf(minuteOf(april))) * TPM);
  const spring = count(april);
  assert.ok(spring.bench > 0 && spring.terrace > 0, `April uses the benches and the terrace (${JSON.stringify(spring)})`);

  const january: World = createWorld(21);
  january.tick = (272 * DAY + hm(13) - START_MIN) * TPM;
  // whoever was already sitting out when the calendar was turned gets up within the hour
  stepMany(january, 90 * TPM);
  const winter = count(january);
  assert.equal(winter.bench, 0, "nobody sits on a bench in the snow");
  assert.equal(winter.terrace, 0, "nor at the tables outside");
  assert.ok(winter.inside > spring.inside, `the stove draws a crowd (${winter.inside} against ${spring.inside})`);
});

test("the idle tram shuttles smoothly between the two ends of the line and never leaves it", () => {
  const a = TRAM_STOPS[0].x,
    b = TRAM_STOPS[TRAM_STOPS.length - 1].x;
  let prev = shuttleX(0),
    lo = Infinity,
    hi = -Infinity;
  assert.equal(prev, a);
  for (let ms = 0; ms <= 200000; ms += 50) {
    const x = shuttleX(ms);
    assert.ok(x >= a && x <= b, `on the line at ${ms}`);
    assert.ok(Math.abs(x - prev) < 0.2, `no jump at ${ms}`);
    prev = x;
    lo = Math.min(lo, x);
    hi = Math.max(hi, x);
  }
  assert.equal(lo, a);
  assert.equal(hi, b);
  assert.equal(shuttleX(-98000), shuttleX(0));
});

test("no two pieces of street furniture stand on the same tile", () => {
  // a bench once stood inside the quay's cash machine
  const seen = new Map<string, string>();
  for (const p of PROPS) {
    const key = `${Math.floor(p.x)},${Math.floor(p.y)}`;
    assert.equal(seen.get(key), undefined, `${p.k} and ${seen.get(key)} both stand on ${key}`);
    seen.set(key, p.k);
  }
});

test("photograph mode's time of year reaches both views from one place", async () => {
  const { showSeason, seasonShown } = await import("../core/season.ts");
  assert.deepEqual(seasonShown(7, 15), seasonOf(7, 15), "the game's own date by default");
  showSeason(1, 15);
  assert.deepEqual(seasonShown(7, 15), seasonOf(1, 15), "the month asked for");
  showSeason(0, 0);
  assert.deepEqual(seasonShown(7, 15), seasonOf(7, 15), "and back");
});
