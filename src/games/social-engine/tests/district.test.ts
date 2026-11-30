import test from "node:test";
import assert from "node:assert/strict";
import type { World } from "../core/types.ts";
import { DAY, TPM, hm, minuteOf, todOf } from "../core/time.ts";
import { hashStr } from "../core/rng.ts";
import { createWorld, SAVE_VERSION } from "../sim/create.ts";
import { stepMany } from "../sim/engine.ts";
import { decodeSave } from "../sim/save.ts";
import { findPath } from "../sim/path.ts";
import { walkTo } from "../sim/autopilot.ts";
import { findTarget } from "../sim/player.ts";
import { serviceAct, serviceView } from "../sim/services.ts";
import { BUILDINGS, CANAL, H, ROUTES, SERVICES, STROLL, T, W, areaName, isGround, isOpen, tileAt } from "../world/map.ts";
import { PEOPLE } from "../world/people.ts";
import { TRAM_FARE, TRAM_STOPS, tramStopAt, tramWait } from "../sim/tram.ts";
import { r2 } from "../core/money.ts";

test("Değirmenaltı lies across a canal, joined to the square by two bridges and nothing else", () => {
  assert.equal(W, 84);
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
  for (const b of BUILDINGS.filter((q) => q.x0 >= 48)) {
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
  old.npcs = old.npcs.filter((n) => !["kenan", "derya", "cemil", "yildiz"].includes(n.id));
  assert.equal(old.npcs.length, 30);
  const body = JSON.stringify(old);
  const back = decodeSave(JSON.stringify({ game: "social-engine", v: 7, sum: hashStr(body), body }));
  assert.equal(back.v, SAVE_VERSION);
  assert.equal(back.npcs.length, PEOPLE.length);
  assert.deepEqual(back.npcs.slice(0, 30).map((n) => [n.id, n.x, n.y]), old.npcs.map((n) => [n.id, n.x, n.y]));
  // and the world goes on: the newcomers wake up and go about their day
  stepMany(back, DAY * TPM);
  assert.ok(back.npcs.filter((n) => ["kenan", "derya", "cemil", "yildiz"].includes(n.id)).every((n) => Number.isFinite(n.x) && Number.isFinite(n.y)));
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
  assert.match(serviceAct(w, "tramvay", "git4", 0), /Cami durağında indin/);
  assert.equal(p.money, r2(10 - TRAM_FARE));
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
