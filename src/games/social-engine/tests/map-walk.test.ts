// The map gives ordinary movement input. Walk the last few cells too, where a path on paper
// can end inside a locked flat or allow a doorway narrower than the player's feet.
import assert from "node:assert/strict";
import test from "node:test";
import type { World } from "../core/types.ts";
import { DAY, START_MIN, TPM, hm } from "../core/time.ts";
import { Pix } from "../render/pix.ts";
import { createWorld } from "../sim/create.ts";
import { gec } from "../sim/gecis.ts";
import { canStandAt, playerTick } from "../sim/movement.ts";
import { findTarget, interact } from "../sim/reach.ts";
import { blocksTracks } from "../sim/street/body.ts";
import { cagir, damaTick, taksiSemtleri } from "../sim/street/dama.ts";
import { steerTo } from "../sim/time/autopilot.ts";
import { places } from "../ui/citymap.ts";
import { phonePage, phonePress } from "../ui/phone.ts";
import { SEMTLER, kapilarOf, semtiGetir } from "../world/areas/index.ts";
import { BUILDINGS, FIRST, SERVICES, buildingById, evKur, homeOfTier, isHere, roomAt } from "../world/district.ts";

async function visit(id: string): Promise<World> {
  await semtiGetir(id);
  const w = createWorld(11);
  if (id !== FIRST) gec(w, id);
  w.tick = (2 * DAY + hm(14) - START_MIN) * TPM;
  w.weather = { kind: "clear", from: 0, to: 0 };
  return w;
}

function approach(w: World, x: number, y: number, label: string, run: boolean): void {
  const p = w.player;
  let still = 0;
  for (let i = 0; i < 1200; i++) {
    if (steerTo(w, x, y, run)) {
      assert.ok(canStandAt(p.x, p.y), label);
      assert.equal(roomAt(Math.floor(p.x), Math.floor(p.y)), roomAt(Math.floor(x), Math.floor(y)), label);
      return;
    }
    const beforeX = p.x, beforeY = p.y;
    playerTick(w);
    still = Math.hypot(beforeX - p.x, beforeY - p.y) < 0.015 ? still + 1 : 0;
    if (still > 10) break;
  }
  assert.fail(`${label}: stopped at ${p.x},${p.y} on the way to ${x},${y}`);
}

for (const { id } of SEMTLER) test(`${id}: every list button, street door, counter, venue and stop is reachable`, async () => {
  const w = await visit(id), p = w.player, from = kapilarOf(id)[0];
  const check = (label: string, x: number, y: number): void => {
    Object.assign(p, { x: from.x, y: from.y, energy: 95 });
    approach(w, x, y, label, Math.hypot(x - p.x, y - p.y) > 5);
  };
  for (const b of BUILDINGS) for (const at of [b.door?.out, b.res]) if (at) check(b.id, at[0] + 0.5, at[1] + 0.5);
  for (const place of places(w)) check(place.name, place.x, place.y);
  for (const s of SERVICES.filter(isHere)) {
    check(s.label, s.x, s.y);
    if (s.id === "kapi") assert.equal(roomAt(Math.floor(s.x), Math.floor(s.y)), 0, s.label);
    if (s.id === "emlak" || s.id === "atm" || s.id.startsWith("mekan:"))
      assert.equal(findTarget(w)?.id, s.id, s.label);
  }
  if (id !== FIRST) {
    p.home.semt = id;
    evKur(id);
  }
  for (p.home.tier = 0; p.home.tier < 5; p.home.tier++) {
    const home = places(w).find((q) => q.name === "Evin")!;
    const door = buildingById(homeOfTier(p.home.tier)).door!.in;
    assert.deepEqual([home.x, home.y], [door[0] + 0.5, door[1] + 0.5]);
    check(home.name, home.x, home.y);
  }
});

test("both bridges keep a runner on solid ground, and an off-centre approach fits through a door", async () => {
  const w = await visit(FIRST), p = w.player;
  for (const y of [10.5, 25.5]) for (const sign of [-1, 1]) {
    Object.assign(p, { x: 46.5 - sign * 3, y, mx: sign, my: 0, run: true });
    for (let i = 0; i < TPM; i++) {
      playerTick(w);
      assert.ok(canStandAt(p.x, p.y));
    }
    assert.ok((p.x - 46.5) * sign > 2);
  }
  const [x, y] = BUILDINGS.find((b) => b.id === "bakkal")!.door!.out;
  Object.assign(p, { x: x + 1.3, y: y + 0.5, mx: 0, my: -1, run: true });
  for (let i = 0; i < TPM && p.y >= y; i++) playerTick(w);
  assert.ok(p.y < y && canStandAt(p.x, p.y));
});

test("a cab called beside a tram line waits off the tracks and can be boarded on foot", async () => {
  const w = await visit(FIRST), p = w.player, stop = kapilarOf(FIRST).find((k) => k.tur === "durak")!;
  Object.assign(p, { x: stop.x, y: stop.y, money: 200 });
  const dest = taksiSemtleri(w)[0];
  for (let i = 0; i < 10 && !w.taksi; i++) cagir(w, dest.id);
  assert.ok(w.taksi);
  for (let i = 0; i < 80 * TPM && w.taksi.st !== "bekler"; i++, w.tick++) damaTick(w);
  assert.equal(w.taksi.st, "bekler");
  const { c } = w.taksi;
  assert.ok(Math.abs(c.y - 10.85) >= 1.04, `cab on the tracks at ${c.x},${c.y}`);
  assert.equal(blocksTracks(c.k, c.y, c.a), false);
  for (let i = 0; i < 6 * TPM && findTarget(w)?.id !== "taksi"; i++, w.tick++) {
    steerTo(w, c.x, c.y);
    playerTick(w);
    damaTick(w);
  }
  assert.equal(findTarget(w)?.id, "taksi");
  interact(w);
  assert.equal(p.held, "taksi");
});

test("a parked car needs enough clearance for its nose only where there are rails", async () => {
  await visit(FIRST);
  assert.equal(blocksTracks("araba", 12, 0), false);
  assert.equal(blocksTracks("araba", 12, Math.PI / 2), true);
  await visit("uskudar");
  assert.equal(blocksTracks("araba", 10.85, Math.PI / 2), false);
});

test("neither the phone nor a stale local taxi order can bring a car onto the islands", async (t) => {
  t.mock.method(Pix.prototype, "canvas", () => ({ width: 1, height: 1, toDataURL: () => "" }));
  const w = await visit("adalar");
  w.player.money = 200;
  phonePress(w, "app:arac");
  assert.doesNotMatch(phonePage(w), /data-ph="dama:/);
  phonePress(w, "app:home");
  assert.match(cagir(w, "karakol"), /taksi yok/);
  assert.equal(w.taksi, undefined);
});
